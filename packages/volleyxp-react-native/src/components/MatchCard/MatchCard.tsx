import { Text, theme, useColors } from '@squilp/react-native';
import { matchStatusText, type MatchCardProps as SharedMatchCardProps, type MatchSide, type MatchStatus } from '@volleyxp/core';
import { Text as NativeText, View } from 'react-native';

export type MatchCardProps = SharedMatchCardProps;

const statusColor = { upcoming: 'info', live: 'live', completed: 'success' } as const satisfies Record<MatchStatus, string>;

function TeamRow({ team, opponent, status, first }: { team: MatchSide; opponent: MatchSide; status: MatchStatus; first: boolean }) {
  const colors = useColors();
  const played = status !== 'upcoming';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.space.inline.sm,
        minHeight: theme.size.control.md,
        paddingLeft: theme.space.inset.md,
        paddingRight: theme.space.inset.sm,
        borderTopWidth: first ? 0 : theme.border.width.thin,
        borderTopColor: colors.borderDefault,
      }}
    >
      {team.seed !== undefined && (
        <Text variant="caption" color="muted">
          {String(team.seed)}
        </Text>
      )}
      {/* The winner is in bold and has a filled set count, never color alone. */}
      <NativeText style={[team.winner ? theme.text.label.lg : theme.text.body.md, { flex: 1, color: team.placeholder ? colors.textMuted : colors.textDefault }]}>{team.name}</NativeText>
      {played &&
        team.setScores?.map((score, index) => (
          <NativeText key={index} style={[theme.text.label.sm, { color: score > (opponent.setScores?.[index] ?? Infinity) ? colors.textDefault : colors.textMuted }]}>
            {score}
          </NativeText>
        ))}
      {played && team.totalSets !== undefined && (
        <View style={{ minWidth: theme.size.icon.lg, height: theme.size.icon.lg, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radius.control, backgroundColor: team.winner ? colors.backgroundSuccess : 'transparent' }}>
          <NativeText style={[theme.text.label.lg, { color: team.winner ? colors.textOnSuccess : colors.textDefault }]}>{team.totalSets}</NativeText>
        </View>
      )}
    </View>
  );
}

// A match: its two teams with seeds and set scores, its status, and its court
// and time (0084). Bracket names it for screen readers and hides this drawing.
export function MatchCard({ shortId, status, team1, team2, location, startTime }: MatchCardProps) {
  const colors = useColors();
  const meta = [status !== 'completed' && location, status === 'upcoming' && startTime].filter(Boolean).join(' · ');
  return (
    <View style={{ gap: theme.space.stack.xs, paddingLeft: shortId ? theme.space.inline.md : 0 }}>
      <View style={{ borderWidth: theme.border.width.thin, borderColor: colors.borderStrong, borderRadius: theme.radius.control, backgroundColor: colors.backgroundRaised }}>
        <TeamRow team={team1} opponent={team2} status={status} first />
        <TeamRow team={team2} opponent={team1} status={status} first={false} />
        {shortId && (
          <View
            style={{
              position: 'absolute',
              left: -theme.space.inline.md,
              top: '50%',
              transform: [{ translateY: '-50%' }],
              paddingHorizontal: theme.space.inline.xs,
              borderWidth: theme.border.width.thin,
              borderColor: colors.borderStrong,
              borderRadius: theme.radius.control,
              backgroundColor: colors.backgroundRaised,
            }}
          >
            <NativeText style={[theme.text.label.sm, { color: colors.textDefault }]}>{shortId}</NativeText>
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.space.inline.md }}>
        <Text variant="overline" color={statusColor[status]}>
          {matchStatusText[status]}
        </Text>
        {meta ? (
          <Text variant="caption" color="muted">
            {meta}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
