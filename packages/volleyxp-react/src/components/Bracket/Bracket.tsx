'use client';

import { Button, Heading, IconButton, Link, Popover, Stack, Text, usePopoverTrigger } from '@squilp/react';
import {
  bracketKeys,
  bracketMove,
  bracketView,
  matchStatusText,
  matchWords,
  type BracketKey,
  type BracketMatch,
  type BracketProps as SharedBracketProps,
  type BracketView,
} from '@volleyxp/core';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { MatchCard } from '../MatchCard/MatchCard.js';
import styles from './Bracket.module.css';

export type BracketProps = SharedBracketProps;

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

// An invisible card in a bye's slot, so every slot of a round is as tall as a
// match and the lines meet where the next match sits.
const byeSide = { name: matchWords.tbd, placeholder: true, winner: false };
const bye = (
  <div className={styles.bye} aria-hidden="true">
    <MatchCard status="upcoming" team1={byeSide} team2={byeSide} />
  </div>
);

const isBracketKey = (key: string): key is BracketKey => (bracketKeys as readonly string[]).includes(key);

// One match: a tree item that opens its details in a Popover (0083, 0084).
function MatchItem({ match, tabbable, register, onFocus }: { match: BracketMatch; tabbable: boolean; register: (id: string, node: HTMLElement | null) => void; onFocus: () => void }) {
  const trigger = usePopoverTrigger();
  return (
    <div
      ref={(node) => register(match.matchId, node)}
      role="treeitem"
      aria-level={match.level}
      aria-posinset={match.position}
      aria-setsize={match.roundSize}
      aria-haspopup="dialog"
      aria-controls={trigger?.id}
      tabIndex={tabbable ? 0 : -1}
      className={styles.item}
      style={trigger?.anchor}
      onFocus={onFocus}
      onClick={() => trigger?.toggle()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          trigger?.toggle();
        }
      }}
    >
      {/* Its name is this summary; the card draws the same and is hidden from screen readers. */}
      <span className={styles.hidden}>{match.description}</span>
      <div aria-hidden="true">
        <MatchCard shortId={match.shortId} status={match.status} team1={match.team1} team2={match.team2} {...(match.location && { location: match.location })} {...(match.startTime && { startTime: match.startTime })} />
      </div>
    </div>
  );
}

// What a match's Popover shows: where its winner and loser go, with a way to
// move to those matches.
function MatchDetails({ match, view, onGo }: { match: BracketMatch; view: BracketView; onGo: (id: string) => void }) {
  const path = (prefix: string, destination: string, to: string | undefined) => (
    <Stack gap="xs">
      <Text variant="body-sm">
        {prefix} {destination}
      </Text>
      {to && view.matches[to] && (
        <Button variant="tertiary" size="sm" iconEnd="next" onPress={() => onGo(to)}>
          {`${matchWords.goTo} ${view.matches[to].shortId}`}
        </Button>
      )}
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
      {match.videoUrl && (
        <Link href={match.videoUrl} variant="standalone" external>
          {matchWords.watch}
        </Link>
      )}
    </Stack>
  );
}

// A tournament bracket, single or double elimination (0084). Rebuilt from
// VolleyXP's Bracket on Squilp: a tree of matches that arrow keys move through
// as it is drawn, each match opening its details in a Popover. Rounds sit in
// columns joined by connector lines; below the medium size class of its own
// width it shows one round at a time, with buttons to move between rounds.
export function Bracket({ teams, matches, format = 'single', label = matchWords.bracket }: BracketProps) {
  const view = useMemo(() => bracketView(teams, matches, format), [teams, matches, format]);
  const first = view.rounds[0]?.slots.find((slot): slot is string => slot !== null);
  const [active, setActive] = useState(first);
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState<string>();
  const items = useRef(new Map<string, HTMLElement>());
  const pending = useRef<string>(undefined);

  const current = active && view.matches[active] ? active : first;
  const roundIndex = (id: string) => view.rounds.findIndex((round) => round.key === view.matches[id]?.roundKey);
  const register = useCallback((id: string, node: HTMLElement | null) => {
    if (node) items.current.set(id, node);
    else items.current.delete(id);
  }, []);

  // Focus moves after the render that shows the match's round.
  useEffect(() => {
    if (!pending.current) return;
    items.current.get(pending.current)?.focus();
    pending.current = undefined;
  });

  const focusMatch = (id: string) => {
    setOpen(undefined);
    setActive(id);
    setShown(roundIndex(id));
    pending.current = id;
  };

  const showRound = (index: number) => {
    setShown(index);
    const firstInRound = view.rounds[index]?.slots.find((slot): slot is string => slot !== null);
    if (firstInRound) setActive(firstInRound);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    // Keys pressed in an open Popover stay there.
    if ((event.target as HTMLElement).getAttribute('role') !== 'treeitem' || !isBracketKey(event.key) || !current) return;
    event.preventDefault();
    const to = bracketMove(view, current, event.key);
    if (to) focusMatch(to);
  };

  const shownRound = view.rounds[shown] ?? view.rounds[0];
  return (
    <div className={styles.container}>
      <div className={styles.pager}>
        <IconButton icon="previous" label={matchWords.previousRound} disabled={shown <= 0} onPress={() => showRound(shown - 1)} />
        <span className={styles.pagerName} aria-live="polite">
          <Text variant="label-lg" as="span">
            {shownRound?.name}
          </Text>
        </span>
        <IconButton icon="next" label={matchWords.nextRound} disabled={shown >= view.rounds.length - 1} onPress={() => showRound(shown + 1)} />
      </div>
      <div className={styles.scroll}>
        <div role="tree" aria-label={label} className={styles.tree} onKeyDown={onKeyDown}>
          {view.sections.map(({ section, name, rounds }) => (
            <div key={section} className={cx(styles.section, rounds.includes(shownRound!) && styles.current)}>
              {view.sections.length > 1 && (
                <div className={styles.sectionName} aria-hidden="true">
                  <Text variant="label-lg" as="span">
                    {name}
                  </Text>
                </div>
              )}
              <div className={styles.rounds}>
                {rounds.map((round, index) => (
                  <div key={round.key} className={cx(styles.round, round === shownRound && styles.shown)}>
                    <div className={styles.roundName} aria-hidden="true">
                      <Text variant="overline" color="muted" as="span">
                        {round.name}
                      </Text>
                    </div>
                    <div className={cx(styles.slots, styles[round.joins], index > 0 && styles.fed)}>
                      {round.slots.map((id, slot) => (
                        <div key={id ?? `bye-${slot}`} className={cx(styles.slot, slot % 2 === 0 ? styles.even : styles.odd, !id && styles.empty)}>
                          {!id && bye}
                          {id && view.matches[id] && (
                            <Popover
                              label={view.matches[id].title}
                              open={open === id}
                              onOpenChange={(next) => setOpen(next ? id : undefined)}
                              trigger={<MatchItem match={view.matches[id]} tabbable={id === current} register={register} onFocus={() => setActive(id)} />}
                            >
                              <MatchDetails match={view.matches[id]} view={view} onGo={focusMatch} />
                            </Popover>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
