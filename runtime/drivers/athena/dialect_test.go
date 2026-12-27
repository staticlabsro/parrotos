package athena

import (
	"testing"
	"time"

	runtimev1 "github.com/staticlabs/statsparrot/proto/gen/statsparrot/runtime/v1"
	"github.com/stretchr/testify/require"
)

func TestSupportsILike(t *testing.T) {
	require.False(t, DialectAthena.SupportsILike(), "Athena has no ILIKE operator")
}

func TestSelectTimeRangeBins(t *testing.T) {
	tests := []struct {
		name       string
		start      time.Time
		end        time.Time
		grain      runtimev1.TimeGrain
		tz         string
		firstDay   int
		firstMonth int
		want       string
	}{
		{
			name:  "utc day",
			start: time.Date(2026, 12, 20, 0, 0, 0, 0, time.UTC),
			end:   time.Date(2026, 12, 23, 0, 0, 0, 0, time.UTC),
			grain: runtimev1.TimeGrain_TIME_GRAIN_DAY,
			tz:    "UTC",
			want:  `SELECT ts AS "event_ts" FROM UNNEST(SEQUENCE(TIMESTAMP '2026-12-20 00:00:00', TIMESTAMP '2026-12-23 00:00:00', INTERVAL '1' DAY)) AS t(ts) WHERE ts < TIMESTAMP '2026-12-23 00:00:00'`,
		},
		{
			name:  "utc week starts on the configured first day",
			start: time.Date(2026, 12, 20, 0, 0, 0, 0, time.UTC),
			end:   time.Date(2027, 1, 4, 0, 0, 0, 0, time.UTC),
			grain: runtimev1.TimeGrain_TIME_GRAIN_WEEK,
			tz:    "UTC",
			want:  `SELECT ts AS "event_ts" FROM UNNEST(SEQUENCE(TIMESTAMP '2026-12-14 00:00:00', TIMESTAMP '2027-01-04 00:00:00', INTERVAL '7' DAY)) AS t(ts) WHERE ts < TIMESTAMP '2027-01-04 00:00:00'`,
		},
		{
			name:  "utc quarter uses three months",
			start: time.Date(2026, 5, 7, 1, 1, 1, 0, time.UTC),
			end:   time.Date(2026, 10, 1, 0, 0, 0, 0, time.UTC),
			grain: runtimev1.TimeGrain_TIME_GRAIN_QUARTER,
			tz:    "UTC",
			want:  `SELECT ts AS "event_ts" FROM UNNEST(SEQUENCE(TIMESTAMP '2026-04-01 00:00:00', TIMESTAMP '2026-10-01 00:00:00', INTERVAL '3' MONTH)) AS t(ts) WHERE ts < TIMESTAMP '2026-10-01 00:00:00'`,
		},
		{
			name:  "non utc day uses wall time and returns a zoned timestamp",
			start: time.Date(2026, 12, 20, 6, 0, 0, 0, time.UTC),
			end:   time.Date(2026, 12, 23, 5, 0, 0, 0, time.UTC),
			grain: runtimev1.TimeGrain_TIME_GRAIN_DAY,
			tz:    "America/New_York",
			want:  `SELECT with_timezone(ts, 'America/New_York') AS "event_ts" FROM UNNEST(SEQUENCE(TIMESTAMP '2026-12-20 00:00:00', TIMESTAMP '2026-12-23 00:00:00', INTERVAL '1' DAY)) AS t(ts) WHERE ts < TIMESTAMP '2026-12-23 00:00:00'`,
		},
		{
			name:  "reversed range still produces valid SQL",
			start: time.Date(2026, 12, 23, 0, 0, 0, 0, time.UTC),
			end:   time.Date(2026, 12, 20, 0, 0, 0, 0, time.UTC),
			grain: runtimev1.TimeGrain_TIME_GRAIN_DAY,
			tz:    "UTC",
			want:  `SELECT ts AS "event_ts" FROM UNNEST(SEQUENCE(TIMESTAMP '2026-12-23 00:00:00', TIMESTAMP '2026-12-23 00:00:00', INTERVAL '1' DAY)) AS t(ts) WHERE ts < TIMESTAMP '2026-12-20 00:00:00'`,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tz, err := time.LoadLocation(tt.tz)
			require.NoError(t, err)
			got, gotArgs, err := DialectAthena.SelectTimeRangeBins(tt.start, tt.end, tt.grain, "event_ts", tz, tt.firstDay, tt.firstMonth)
			require.NoError(t, err)
			require.Equal(t, tt.want, got)
			require.Nil(t, gotArgs)
		})
	}
}

func TestSelectTimeRangeBinsRejectsMillisecond(t *testing.T) {
	_, _, err := DialectAthena.SelectTimeRangeBins(
		time.Date(2026, 12, 20, 0, 0, 0, 0, time.UTC),
		time.Date(2026, 12, 23, 0, 0, 0, 0, time.UTC),
		runtimev1.TimeGrain_TIME_GRAIN_MILLISECOND,
		"event_ts",
		time.UTC,
		1,
		1,
	)
	require.ErrorContains(t, err, "not supported")
}
