import { Button, Heading, IconButton, Link, Popover, Stack, Text, theme, useColors, usePopoverTrigger } from '@squilp/react-native';
import { sizeClassFor } from '@squilp/core';
import { bracketView, matchStatusText, matchWords, type BracketMatch, type BracketProps as SharedBracketProps, type BracketRound, type BracketView } from '@volleyxp/core';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View, type ViewStyle } from 'react-native';
import { MatchCard } from '../MatchCard/MatchCard.js';

export type BracketProps = SharedBracketProps;

// One match: a button named by its summary, which opens its details in a
// Popover (0083, 0084). The drawing is hidden from screen readers.
function MatchItem({ match }: { match: BracketMatch }) {
  const trigger = usePopoverTrigger();
  const colors = useColors();
  return (
    <Pressable
      ref={trigger?.ref}
      role="button"
      aria-label={match.description}
      aria-expanded={trigger?.expanded}
      accessibilityHint={matchWords.details}
      onPress={trigger?.toggle}
      style={({ pressed }) => ({ flex: 1, borderRadius: theme.radius.control, backgroundColor: pressed ? colors.backgroundSubtlePressed : 'transparent' })}
    >
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <MatchCard
          shortId={match.shortId}
          status={match.status}
          team1={match.team1}
          team2={match.team2}
          {...(match.location && { location: match.location })}
          {...(match.startTime && { startTime: match.startTime })}
        />
      </View>
    </Pressable>
  );
}

function MatchDetails({ match, view, onGo }: { match: BracketMatch; view: BracketView; onGo: (id: string) => void }) {
  const path = (prefix: string, destination: string, to: string | undefined) => (
    <Stack gap="xs">
      <Text variant="body-sm">{`${prefix} ${destination}`}</Text>
      {to && view.matches[to] ? (
        <Button variant="tertiary" size="sm" iconEnd="next" onPress={() => onGo(to)}>
          {`${matchWords.goTo} ${view.matches[to].shortId}`}
        </Button>
      ) : null}
    </Stack>
  );
  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Text variant="overline" color="muted">
          {matchStatusText[match.status]}
        </Text>
        <Heading level={3} size="sm">
          {match.title}
        </Heading>
      </Stack>
      <MatchCard status={match.status} team1={match.team1} team2={match.team2} {...(match.location && { location: match.location })} {...(match.startTime && { startTime: match.startTime })} />
      {path(match.winnerPath.eliminated ? matchWords.winnerFinishes : matchWords.winnerAdvances, match.winnerPath.destination, match.winnerPath.matchId)}
      {path(match.loserPath.eliminated ? matchWords.loserFinishes : matchWords.loserGoes, match.loserPath.destination, match.loserPath.matchId)}
      {match.videoUrl ? (
        <Link href={match.videoUrl} variant="standalone" external>
          {matchWords.watch}
        </Link>
      ) : null}
    </Stack>
  );
}

// The lines between rounds, drawn as borders on absolutely placed views.
function Connectors({ round, even, fed }: { round: BracketRound; even: boolean; fed: boolean }) {
  const colors = useColors();
  const join = theme.space.inline.lg;
  const line = { borderColor: colors.borderStrong } as const;
  const width = theme.border.width.thin;
  const out: ViewStyle | undefined =
    round.joins === 'pairs'
      ? { position: 'absolute', left: '100%', width: join, borderRightWidth: width, ...(even ? { top: '50%', bottom: 0, borderTopWidth: width } : { top: 0, bottom: '50%', borderBottomWidth: width }) }
      : round.joins === 'straight'
        ? { position: 'absolute', left: '100%', width: join, top: '50%', borderTopWidth: width }
        : undefined;
  return (
    <>
      {fed && <View pointerEvents="none" style={{ position: 'absolute', right: '100%', width: join, top: '50%', borderTopWidth: width, ...line }} />}
      {out && <View pointerEvents="none" style={{ ...out, ...line }} />}
    </>
  );
}

// A tournament bracket, single or double elimination (0084), on Squilp. Below
// the medium size class of its own width it shows one round at a time, with
// buttons to move between rounds; wider, it draws every round in columns joined
// by lines, scrolling sideways. Each match opens its details in a Popover.
export function Bracket({ teams, matches, format = 'single', label = matchWords.bracket }: BracketProps) {
  const view = useMemo(() => bracketView(teams, matches, format), [teams, matches, format]);
  const colors = useColors();
  const [width, setWidth] = useState<number>();
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState<string>();
  const compact = width === undefined || sizeClassFor(width) === 'compact';

  // Going to another match closes these details and opens that match's. iOS
  // cannot present a Modal while another is closing, so the second waits for
  // the first to go.
  const goTo = (id: string) => {
    setOpen(undefined);
    const index = view.rounds.findIndex((round) => round.key === view.matches[id]?.roundKey);
    if (index >= 0) setShown(index);
    setTimeout(() => setOpen(id), theme.motion.duration.slow);
  };

  const item = (id: string): ReactNode =>
    view.matches[id] ? (
      <Popover label={view.matches[id].title} open={open === id} onOpenChange={(next) => setOpen(next ? id : undefined)} trigger={<MatchItem match={view.matches[id]} />}>
        <MatchDetails match={view.matches[id]} view={view} onGo={goTo} />
      </Popover>
    ) : null;

  const roundName = (name: string) => (
    <View style={{ paddingBottom: theme.space.stack.xs, borderBottomWidth: theme.border.width.thin, borderBottomColor: colors.borderDefault }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Text variant="overline" color="muted">
        {name}
      </Text>
    </View>
  );

  const shownRound = view.rounds[shown] ?? view.rounds[0];
  return (
    <View aria-label={label} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {compact && shownRound ? (
        <Stack gap="sm">
          <Stack direction="horizontal" justify="between" align="center">
            <IconButton icon="previous" label={matchWords.previousRound} disabled={shown <= 0} onPress={() => setShown(shown - 1)} />
            <View aria-live="polite">
              <Text variant="label-lg">{shownRound.name}</Text>
            </View>
            <IconButton icon="next" label={matchWords.nextRound} disabled={shown >= view.rounds.length - 1} onPress={() => setShown(shown + 1)} />
          </Stack>
          <View role="list">
            {shownRound.slots.map((id, index) =>
              id ? (
                <View key={id} role="listitem" style={{ paddingVertical: theme.space.stack.sm }}>
                  {item(id)}
                </View>
              ) : (
                <View key={`bye-${index}`} />
              ),
            )}
          </View>
        </Stack>
      ) : (
        <ScrollView horizontal>
          <View style={{ gap: theme.space.stack.xl, padding: theme.space.inset.sm }}>
            {view.sections.map(({ section, name, rounds }) => (
              <View key={section} style={{ gap: theme.space.stack.md }}>
                {view.sections.length > 1 && <Heading level={3} size="xs">{name}</Heading>}
                <View style={{ flexDirection: 'row', alignItems: 'stretch', gap: 2 * theme.space.inline.lg }}>
                  {rounds.map((round, roundIndex) => (
                    <View key={round.key} style={{ gap: theme.space.stack.sm }}>
                      {roundName(round.name)}
                      <View style={{ flex: 1 }}>
                        {round.slots.map((id, index) => (
                          <View key={id ?? `bye-${index}`} style={{ flex: 1, justifyContent: 'center', paddingVertical: theme.space.stack.sm }}>
                            {id ? (
                              <>
                                {item(id)}
                                <Connectors round={round} even={index % 2 === 0} fed={roundIndex > 0} />
                              </>
                            ) : (
                              // An invisible card keeps a bye's slot as tall as a match.
                              <View style={{ opacity: 0 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                                <MatchCard status="upcoming" team1={{ name: matchWords.tbd, placeholder: true, winner: false }} team2={{ name: matchWords.tbd, placeholder: true, winner: false }} />
                              </View>
                            )}
                          </View>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
