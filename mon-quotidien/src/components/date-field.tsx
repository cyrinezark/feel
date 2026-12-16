import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import {
  formatDate,
  monthGrid,
  monthOf,
  nextMonth,
  previousMonth,
  todayIso,
  type IsoDate,
} from '@/lib/dates';

import { Icon } from './icon';
import { PressScale } from './press-scale';
import { RiseIn } from './rise-in';
import { ThemedText } from './themed-text';

interface DateFieldProps {
  label: string;
  value: IsoDate | null;
  onChange: (date: IsoDate) => void;
  /** Last day that can be picked (e.g. today for "last period started"). */
  max?: IsoDate;
  min?: IsoDate;
}

/** A date shown as DD-MM-YYYY; tapping it opens a calendar to pick another day. */
export function DateField({ label, value, onChange, max, min }: DateFieldProps) {
  const { t } = useStrings();
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.wrap}>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : t.calendar.pick}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        depth={0.98}
        style={[
          styles.field,
          { borderColor: open ? theme.accent : theme.border, backgroundColor: theme.background },
        ]}
      >
        <Icon name="calendar" size={20} color={theme.accent} />
        <ThemedText
          style={[styles.value, value === null && { color: theme.textSecondary }]}
          themeColor={value ? 'text' : 'textSecondary'}
        >
          {value ? formatDate(value) : t.calendar.pick}
        </ThemedText>
        <ThemedText themeColor="textSecondary">{open ? '▴' : '▾'}</ThemedText>
      </PressScale>
      {open ? (
        <RiseIn>
          <Calendar
            value={value}
            max={max}
            min={min}
            onPick={(date) => {
              onChange(date);
              setOpen(false);
            }}
          />
        </RiseIn>
      ) : null}
    </View>
  );
}

/** A month of days, Monday first, with arrows to move between months. */
export function Calendar({
  value,
  onPick,
  max,
  min,
}: {
  value: IsoDate | null;
  onPick: (date: IsoDate) => void;
  max?: IsoDate;
  min?: IsoDate;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  const today = todayIso();
  const [month, setMonth] = useState(monthOf(value ?? (max && max < today ? max : today)));
  const year = Number(month.slice(0, 4));
  const monthName = t.calendar.months[Number(month.slice(5, 7)) - 1] ?? '';
  const allowed = (date: IsoDate) => (!max || date <= max) && (!min || date >= min);
  const canGoNext = !max || nextMonth(month) <= monthOf(max);
  const canGoBack = !min || previousMonth(month) >= monthOf(min);
  const days = monthGrid(month);
  const weeks = [0, 1, 2, 3, 4, 5].map((w) => days.slice(w * 7, w * 7 + 7));

  return (
    <View style={[styles.calendar, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.header}>
        <Arrow
          label={t.calendar.previous}
          text="‹"
          disabled={!canGoBack}
          onPress={() => setMonth(previousMonth(month))}
        />
        <ThemedText
          style={styles.month}
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
        >
          {`${monthName} ${year}`}
        </ThemedText>
        <Arrow
          label={t.calendar.next}
          text="›"
          disabled={!canGoNext}
          onPress={() => setMonth(nextMonth(month))}
        />
      </View>
      <View style={styles.week}>
        {t.calendar.weekdays.map((d, i) => (
          <ThemedText key={i} type="label" themeColor="textSecondary" style={styles.weekday}>
            {d}
          </ThemedText>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0]?.date} style={styles.week}>
          {week.map(({ date, inMonth }) => {
            const chosen = date === value;
            const ok = allowed(date);
            return (
              <PressScale
                key={date}
                accessibilityRole="button"
                accessibilityLabel={t.calendar.dayLabel(formatDate(date), chosen)}
                accessibilityState={{ selected: chosen, disabled: !ok }}
                disabled={!ok}
                onPress={() => onPick(date)}
                depth={0.86}
                style={[
                  styles.day,
                  chosen && { backgroundColor: theme.accent },
                  date === today && !chosen && { borderWidth: 1.5, borderColor: theme.accent },
                ]}
              >
                <ThemedText
                  style={[
                    styles.dayText,
                    chosen && { color: theme.onAccent, fontWeight: 700 },
                    (!inMonth || !ok) && styles.faded,
                  ]}
                >
                  {String(Number(date.slice(8, 10)))}
                </ThemedText>
              </PressScale>
            );
          })}
        </View>
      ))}
      {allowed(today) && value !== today ? (
        <PressScale
          accessibilityRole="button"
          onPress={() => onPick(today)}
          style={styles.todayButton}
        >
          <ThemedText themeColor="accent" style={styles.bold}>
            {t.calendar.today}
          </ThemedText>
        </PressScale>
      ) : null}
    </View>
  );
}

function Arrow({
  label,
  text,
  disabled,
  onPress,
}: {
  label: string;
  text: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.arrow, { borderColor: theme.border }, disabled && styles.faded]}
    >
      <ThemedText style={styles.arrowText}>{text}</ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  field: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  value: { flex: 1, fontSize: 17, fontVariant: ['tabular-nums'] },
  calendar: { borderRadius: 20, padding: 12, gap: 4, maxWidth: 380 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 6,
  },
  month: { fontSize: 17, fontWeight: 700, textTransform: 'capitalize' },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: { fontSize: 22, lineHeight: 24, fontWeight: 600 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  day: {
    flex: 1,
    aspectRatio: 1,
    maxHeight: 48,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { fontSize: 15, fontVariant: ['tabular-nums'] },
  faded: { opacity: 0.3 },
  todayButton: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 16 },
  bold: { fontWeight: 600 },
});
