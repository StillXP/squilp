import { Text } from '@squilp/react';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { matchStatusText, matchWords, type MatchCardProps as SharedMatchCardProps, type MatchSide, type MatchStatus } from '@volleyxp/core';
import styles from './MatchCard.module.css';

export type MatchCardProps = SharedMatchCardProps;

const statusColor = { upcoming: 'info', live: 'live', completed: 'success' } as const satisfies Record<MatchStatus, string>;

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

function TeamRow({ team, opponent, status }: { team: MatchSide; opponent: MatchSide; status: MatchStatus }) {
  const played = status !== 'upcoming';
  return (
    <div className={styles.team}>
      {team.seed !== undefined && (
        <Text variant="caption" color="muted" as="span">
          {team.seed}
        </Text>
      )}
      {/* The winner is in bold and has a filled set count, never color alone. */}
      <span className={cx(styles.name, textStyles[team.winner ? 'label-lg' : 'body-md'], team.placeholder && styles.placeholder)}>
        {team.name}
        {team.winner && <span className={styles.hidden}>, {matchWords.won}</span>}
      </span>
      {played && team.setScores && (
        <span className={styles.sets}>
          {team.setScores.map((score, index) => (
            <span key={index} className={cx(textStyles['label-sm'], styles.set, score > (opponent.setScores?.[index] ?? Infinity) && styles.setWon)}>
              {score}
            </span>
          ))}
        </span>
      )}
      {played && team.totalSets !== undefined && <span className={cx(textStyles['label-lg'], styles.total, team.winner && styles.totalWon)}>{team.totalSets}</span>}
    </div>
  );
}

// A match: its two teams with seeds and set scores, its status, and its court
// and time (0084). Rebuilt from VolleyXP's MatchCard on Squilp's tokens. It has
// no target of its own: Bracket makes the whole match one.
export function MatchCard({ shortId, status, team1, team2, location, startTime }: MatchCardProps) {
  const meta = [status !== 'completed' && location, status === 'upcoming' && startTime].filter(Boolean).join(' · ');
  return (
    <div className={styles.match}>
      <div className={styles.score}>
        {shortId && <span className={cx(textStyles['label-sm'], styles.id)}>{shortId}</span>}
        <TeamRow team={team1} opponent={team2} status={status} />
        <TeamRow team={team2} opponent={team1} status={status} />
      </div>
      <div className={styles.footer}>
        <Text variant="overline" color={statusColor[status]} as="span">
          {matchStatusText[status]}
        </Text>
        {meta && (
          <Text variant="caption" color="muted" as="span">
            {meta}
          </Text>
        )}
      </div>
    </div>
  );
}
