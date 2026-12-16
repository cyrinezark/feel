import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/choice';
import { Icon, type IconName } from '@/components/icon';
import { Panel, PanelTitle } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';
import { formatDate, monthOf, type IsoDate } from '@/lib/dates';
import type { Strings } from '@/lib/i18n';
import { formatCents, type Cents } from '@/lib/money';

import { markCostsSeen, recategorize } from '../data/bank-sync';
import {
  DEFAULT_CATEGORIES,
  UNCATEGORIZED_ID,
  unusualKey,
  type LeftToSpend,
  type Transaction,
  type Unusual,
} from '../domain';
import { leftToSpendHeadline, perDayHint } from '../domain';
import type { useMoney } from './use-budget';

type Money = ReturnType<typeof useMoney>;

export const CATEGORY_ICON: Record<string, IconName> = {
  income: 'wallet',
  friends: 'hands',
  rent: 'home',
  bills: 'mail',
  subscriptions: 'cards',
  gym: 'dumbbell',
  groceries: 'basket',
  'food-out': 'bowl',
  transport: 'link',
  shopping: 'shirt',
  gifts: 'heart',
  health: 'pill',
  home: 'home',
  travel: 'sun',
  other: 'dot',
  uncategorized: 'sparkle',
  savings: 'leaf',
  internal: 'link',
};

const categoryName = (t: Strings, id: string) => t.money.categories[id] ?? id;

/** Big "left to spend" number, the per-day hint and where the income date came from. */
export function LeftPanel({ money }: { money: Money }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const hint = perDayHint(money.left, lang);
  const income = money.lastIncomeDate
    ? money.incomeFound
      ? t.money.incomeFound(formatDate(money.lastIncomeDate))
      : t.money.incomeTyped(formatDate(money.lastIncomeDate))
    : null;
  return (
    <View
      accessible
      accessibilityLabel={`${t.budget.leftToSpend}: ${leftToSpendHeadline(money.left.amount, lang)}`}
      style={[styles.soft, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}
    >
      <ThemedText type="label" themeColor="textSecondary">
        {t.budget.leftToSpend}
      </ThemedText>
      <ThemedText style={styles.big} numberOfLines={1} adjustsFontSizeToFit>
        {leftToSpendHeadline(money.left.amount, lang)}
      </ThemedText>
      {hint ? <ThemedText themeColor="textSecondary">{hint}</ThemedText> : null}
      {income ? (
        <ThemedText type="label" themeColor="textSecondary">
          {income}
        </ThemedText>
      ) : null}
    </View>
  );
}

/** Spending this month on the hero colour, with one bar per day (tap a day to see it). */
export function SpentPanel({ money, today }: { money: Money; today: IsoDate }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const [day, setDay] = useState<number | null>(null);
  const { spending, change } = money;
  const month = t.calendar.months[Number(monthOf(today).slice(5)) - 1] ?? '';
  const top = Math.max(1, ...spending.days);
  const changeText =
    change === null
      ? null
      : change === 0
        ? t.money.sameAsLastMonth
        : t.money.vsLastMonth(`${change > 0 ? '+' : '−'}${Math.abs(change)}%`);
  const picked = day === null ? null : spending.days[day];
  const dateOf = (d: number) => `${today.slice(0, 8)}${String(d + 1).padStart(2, '0')}`;
  return (
    <View style={[styles.hero, { backgroundColor: theme.hero }]}>
      <ThemedText type="label" style={{ color: theme.heroMuted }}>
        {`${t.money.spentIn(lang === 'fr' ? month.toLocaleLowerCase('fr') : month)} · ${t.money.dayToDay}`}
      </ThemedText>
      <View style={styles.baseline}>
        <ThemedText style={[styles.heroNumber, { color: theme.heroInk }]}>
          {formatCents(spending.spent, lang)}
        </ThemedText>
        {changeText ? (
          <ThemedText type="label" style={[styles.shrink, { color: theme.heroMuted }]}>
            {changeText}
          </ThemedText>
        ) : null}
      </View>
      <View style={styles.bars}>
        {spending.days.map((cents, d) => (
          <PressScale
            key={d}
            accessibilityRole="button"
            accessibilityLabel={t.money.daySpent(formatDate(dateOf(d)), formatCents(cents, lang))}
            onPress={() => setDay(day === d ? null : d)}
            style={[
              styles.bar,
              {
                height: `${Math.max(6, (cents / top) * 100)}%`,
                backgroundColor:
                  day === d ? theme.heroInk : withAlpha(theme.heroMuted, cents > 0 ? 0.75 : 0.25),
              },
            ]}
          >
            {null}
          </PressScale>
        ))}
      </View>
      {picked !== null && picked !== undefined && day !== null ? (
        <ThemedText type="label" style={{ color: theme.heroInk }}>
          {t.money.daySpent(formatDate(dateOf(day)), formatCents(picked, lang))}
        </ThemedText>
      ) : null}
    </View>
  );
}

/** Spending by category. Open one to see its payments and move one elsewhere. */
export function WherePanel({
  money,
  today,
  open,
  onOpen,
  stretch,
}: {
  money: Money;
  today: IsoDate;
  stretch?: boolean;
  open: string | null;
  onOpen: (id: string | null) => void;
}) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const { byCategory } = money.spending;
  const top = Math.max(1, ...byCategory.map((c) => c.amount));
  const month = monthOf(today);
  return (
    <Panel style={stretch ? styles.stretch : undefined}>
      <PanelTitle icon="chart">{t.money.whereItGoes}</PanelTitle>
      {byCategory.length === 0 ? (
        <ThemedText themeColor="textSecondary">{t.money.nothingYet}</ThemedText>
      ) : null}
      {byCategory.map((c) => (
        <View key={c.categoryId} style={styles.catBlock}>
          <PressScale
            accessibilityRole="button"
            accessibilityState={{ expanded: open === c.categoryId }}
            accessibilityLabel={`${categoryName(t, c.categoryId)}: ${formatCents(c.amount, lang)}`}
            onPress={() => onOpen(open === c.categoryId ? null : c.categoryId)}
            style={styles.catRow}
          >
            <Icon name={CATEGORY_ICON[c.categoryId] ?? 'dot'} size={18} color={theme.accent} />
            <ThemedText style={styles.catName} numberOfLines={1}>
              {categoryName(t, c.categoryId)}
            </ThemedText>
            <View
              style={[styles.track, { backgroundColor: withAlpha(theme.backgroundElement, 0.9) }]}
            >
              <View
                style={[
                  styles.fill,
                  { width: `${(c.amount / top) * 100}%`, backgroundColor: theme.accent },
                ]}
              />
            </View>
            <ThemedText style={styles.amount}>{formatCents(c.amount, lang)}</ThemedText>
          </PressScale>
          {open === c.categoryId ? (
            <CategoryPayments
              list={money.transactions.filter(
                (p) => p.categoryId === c.categoryId && p.amount < 0 && monthOf(p.date) === month,
              )}
            />
          ) : null}
        </View>
      ))}
    </Panel>
  );
}

const MOVABLE = DEFAULT_CATEGORIES.filter(
  (c) => c.id !== UNCATEGORIZED_ID && c.kind !== 'income',
).map((c) => c.id);

function CategoryPayments({ list }: { list: Transaction[] }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const [moving, setMoving] = useState<string | null>(null);
  return (
    <View style={[styles.payments, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}>
      {list.slice(0, 8).map((p) => (
        <View key={p.id} style={styles.paymentBlock}>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={`${p.description}, ${formatDate(p.date)}, ${formatCents(-p.amount, lang)}`}
            onPress={() => setMoving(moving === p.id ? null : p.id)}
            style={styles.paymentRow}
          >
            <ThemedText style={styles.paymentName} numberOfLines={1}>
              {p.description}
            </ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {formatDate(p.date)}
            </ThemedText>
            <ThemedText style={styles.amount}>{formatCents(-p.amount, lang)}</ThemedText>
          </PressScale>
          {moving === p.id ? (
            <View style={styles.move}>
              <ThemedText type="label" themeColor="textSecondary">
                {t.money.moveTo}
              </ThemedText>
              <View style={styles.chips}>
                {MOVABLE.map((id) => (
                  <Chip
                    key={id}
                    label={categoryName(t, id)}
                    on={p.categoryId === id}
                    onPress={() => {
                      setMoving(null);
                      void recategorize(p.id, id, true);
                    }}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

function unusualText(u: Exclude<Unusual, { kind: 'new' }>, t: Strings, lang: 'en' | 'fr') {
  switch (u.kind) {
    case 'twice':
      return {
        icon: 'cards' as const,
        title: t.money.twiceTitle,
        body: t.money.twiceBody(
          formatCents(-u.transaction.amount, lang),
          u.transaction.description,
          formatDate(u.transaction.date),
        ),
      };
    case 'big':
      return {
        icon: 'chart' as const,
        title: t.money.bigTitle(u.transaction.description),
        body: t.money.bigBody(formatCents(-u.transaction.amount, lang), formatCents(u.usual, lang)),
      };
    case 'toSort':
      return {
        icon: 'sparkle' as const,
        title: t.money.toSortTitle(u.count),
        body: t.money.toSortBody,
      };
  }
}

/** "Worth a look": never a reproach, one tap to say it's fine. */
export function UnusualPanel({
  money,
  onSort,
  stretch,
}: {
  money: Money;
  onSort: () => void;
  stretch?: boolean;
}) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  if (money.unusual.length === 0) return null;
  const costs = money.unusual.flatMap((u) => (u.kind === 'new' ? [u] : []));
  const others = money.unusual.flatMap((u) => (u.kind === 'new' ? [] : [u]));
  const soft = { backgroundColor: withAlpha(theme.backgroundElement, 0.62) };
  return (
    <Panel style={stretch ? styles.stretch : undefined}>
      <PanelTitle icon="sparkle">{t.money.unusual}</PanelTitle>
      {others.slice(0, 4).map((u) => {
        const text = unusualText(u, t, lang);
        const key = unusualKey(u);
        return (
          <View key={key} style={[styles.unusual, soft]}>
            <View style={styles.unusualText}>
              <Icon name={text.icon} size={18} color={theme.accent} />
              <View style={styles.flex}>
                <ThemedText style={styles.strong}>{text.title}</ThemedText>
                <ThemedText type="label" themeColor="textSecondary">
                  {text.body}
                </ThemedText>
              </View>
            </View>
            <View style={styles.actions}>
              {u.kind === 'toSort' ? (
                <SmallButton label={t.money.sortThem} primary onPress={onSort} />
              ) : (
                <SmallButton label={t.money.itsFine} onPress={() => void markCostsSeen([key])} />
              )}
            </View>
          </View>
        );
      })}
      {costs.length > 0 ? (
        <View style={[styles.unusual, soft]}>
          <View style={styles.unusualText}>
            <Icon name="calendar" size={18} color={theme.accent} />
            <View style={styles.flex}>
              <ThemedText style={styles.strong}>{t.money.newCosts(costs.length)}</ThemedText>
              <ThemedText type="label" themeColor="textSecondary">
                {t.money.newCostsBody}
              </ThemedText>
              {costs.map(({ cost }) => (
                <ThemedText key={cost.id} type="label">
                  {t.money.costLine(cost.name, formatCents(cost.amount, lang), cost.dayOfMonth)}
                </ThemedText>
              ))}
            </View>
          </View>
          <View style={styles.actions}>
            <SmallButton
              label={t.money.gotIt}
              onPress={() => void markCostsSeen(costs.map(unusualKey))}
            />
          </View>
        </View>
      ) : null}
    </Panel>
  );
}

export function SmallButton({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.small,
        primary
          ? { backgroundColor: theme.accent }
          : { borderWidth: 1, borderColor: theme.border, backgroundColor: theme.background },
      ]}
    >
      <ThemedText
        type="label"
        style={[styles.strong, { color: primary ? theme.onAccent : theme.text }]}
      >
        {label}
      </ThemedText>
    </PressScale>
  );
}

/** Fixed costs still to leave before the next income. */
export function UpcomingPanel({ left, stretch }: { left: LeftToSpend; stretch?: boolean }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const total: Cents = left.upcoming.reduce((sum, u) => sum + u.cost.amount, 0);
  const until = left.nextIncome ? formatDate(left.nextIncome).slice(0, 5) : '—';
  return (
    <Panel style={stretch ? styles.stretch : undefined}>
      <PanelTitle
        icon="calendar"
        right={<ThemedText style={styles.amount}>{`−${formatCents(total, lang)}`}</ThemedText>}
      >
        {t.money.stillToPay(until)}
      </PanelTitle>
      {left.upcoming.length === 0 ? (
        <ThemedText themeColor="textSecondary">{t.money.nothingToPay}</ThemedText>
      ) : null}
      {left.upcoming.map((u) => (
        <View
          key={`${u.cost.id}:${u.dueDate}`}
          style={[styles.line, { borderTopColor: theme.border }]}
        >
          <ThemedText style={styles.flex} numberOfLines={1}>
            {u.cost.name || t.budget.fixedCost}{' '}
            <ThemedText type="label" themeColor="textSecondary">
              {`· ${formatDate(u.dueDate).slice(0, 5)}`}
            </ThemedText>
          </ThemedText>
          <ThemedText style={styles.amount}>{formatCents(u.cost.amount, lang)}</ThemedText>
        </View>
      ))}
    </Panel>
  );
}

/** The latest payments, money in and out. */
export function PaymentsPanel({ money, max = 8 }: { money: Money; max?: number }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  if (money.transactions.length === 0) return null;
  return (
    <Panel style={styles.stretch}>
      <PanelTitle icon="cards">{t.money.payments}</PanelTitle>
      {money.transactions.slice(0, max).map((p) => (
        <View key={p.id} style={[styles.line, { borderTopColor: theme.border }]}>
          <Icon name={CATEGORY_ICON[p.categoryId] ?? 'dot'} size={16} color={theme.accent} />
          <View style={styles.flex}>
            <ThemedText numberOfLines={1}>{p.description}</ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {`${formatDate(p.date)} · ${categoryName(t, p.categoryId)}${p.status === 'pending' ? ` · ${t.money.pending}` : ''}`}
            </ThemedText>
          </View>
          <ThemedText style={[styles.amount, p.amount > 0 && { color: theme.accent }]}>
            {`${p.amount > 0 ? '+' : '−'}${formatCents(Math.abs(p.amount), lang)}`}
          </ThemedText>
        </View>
      ))}
    </Panel>
  );
}

const styles = StyleSheet.create({
  soft: { flexGrow: 1, borderRadius: 30, padding: 22, gap: 4 },
  big: {
    fontSize: 52,
    lineHeight: 60,
    fontWeight: 600,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  hero: { flexGrow: 1, borderRadius: 30, padding: 18, gap: 12 },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 10,
  },
  baseline: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  shrink: { flexShrink: 1 },
  heroNumber: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: 700,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 64 },
  bar: { flex: 1, borderRadius: 4, minHeight: 4 },
  catBlock: { gap: 6 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
  catName: { width: 120, fontSize: 14 },
  track: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  amount: { minWidth: 70, textAlign: 'right', fontSize: 14, fontVariant: ['tabular-nums'] },
  payments: { marginLeft: 28, borderRadius: 12, padding: 10, gap: 4 },
  paymentBlock: { gap: 6 },
  paymentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  paymentName: { flex: 1, fontSize: 14 },
  move: { gap: 6, paddingBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  unusual: { borderRadius: 20, padding: 14, gap: 10 },
  unusualText: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  strong: { fontWeight: 600 },
  actions: { flexDirection: 'row', gap: 8, paddingLeft: 30 },
  small: { height: 34, paddingHorizontal: 12, borderRadius: 12, justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderTopWidth: 1 },
  stretch: { flexGrow: 1 },
});
