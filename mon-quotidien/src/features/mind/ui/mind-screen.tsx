import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { CheckChips, Chip } from '@/components/choice';
import { Icon } from '@/components/icon';
import { Panel, PanelTitle } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { Screen, useDeskColumns } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';
import { formatDate } from '@/lib/dates';

import {
  MOMENT_KINDS,
  needsHelpLines,
  SKILLS,
  suggestSkills,
  type Moment,
  type MomentKind,
  type Skill,
} from '../domain';
import { BreathingGuide, BubbleWrap } from './calm-tools';
import { call, forgetMoment, logMoment, markHelped, useMind } from './use-mind';

type Mind = ReturnType<typeof useMind>;
type Tab = 'moments' | 'skills' | 'calm';

const clock = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

function Button({
  label,
  onPress,
  primary,
  icon,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  icon?: 'plus' | 'shield';
}) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.button,
        primary
          ? { backgroundColor: theme.accent, borderColor: theme.accent }
          : { borderColor: theme.border },
      ]}
    >
      {icon ? <Icon name={icon} size={18} color={primary ? theme.onAccent : theme.accent} /> : null}
      <ThemedText style={[styles.strong, primary && { color: theme.onAccent }]}>{label}</ThemedText>
    </PressScale>
  );
}

/** Help lines, first after any crisis or very strong moment (France: 3114 and 112). */
function HelpCard() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <View style={[styles.hero, { backgroundColor: theme.hero }]} accessibilityRole="alert">
      <View style={styles.titleRow}>
        <Icon name="shield" size={20} color={theme.heroInk} />
        <ThemedText style={[styles.strong, { color: theme.heroInk }]}>
          {t.mind.helpTitle}
        </ThemedText>
      </View>
      <PressScale
        accessibilityRole="link"
        onPress={() => call('3114')}
        style={[styles.helpButton, { backgroundColor: theme.heroInk }]}
      >
        <ThemedText style={[styles.strong, { color: theme.hero }]}>{t.mind.help3114}</ThemedText>
      </PressScale>
      <PressScale
        accessibilityRole="link"
        onPress={() => call('112')}
        style={[styles.helpButton, { borderColor: theme.heroMuted, borderWidth: 1 }]}
      >
        <ThemedText style={[styles.strong, { color: theme.heroInk }]}>{t.mind.help112}</ThemedText>
      </PressScale>
    </View>
  );
}

function LogForm({
  onSaved,
  onCancel,
}: {
  onSaved: (m: { id: string; kinds: MomentKind[]; level: number }) => void;
  onCancel: () => void;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  const [kinds, setKinds] = useState<MomentKind[]>([]);
  const [level, setLevel] = useState(5);
  const [note, setNote] = useState('');
  const save = async () => {
    if (kinds.length === 0) return;
    const id = await logMoment(kinds, level, note);
    onSaved({ id, kinds, level });
  };
  return (
    <Panel>
      <PanelTitle icon="heart">{t.mind.logMoment}</PanelTitle>
      <ThemedText style={styles.strong}>{t.mind.whatKind}</ThemedText>
      <CheckChips
        options={MOMENT_KINDS}
        labels={t.mind.kinds}
        selected={kinds}
        onToggle={(k) =>
          setKinds((list) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]))
        }
      />
      <View style={styles.between}>
        <ThemedText style={styles.strong}>{t.mind.howStrong}</ThemedText>
        <ThemedText themeColor="textSecondary">{t.mind.level(level)}</ThemedText>
      </View>
      <View style={styles.levels} accessibilityRole="radiogroup">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <PressScale
            key={n}
            accessibilityRole="radio"
            accessibilityState={{ selected: n === level }}
            accessibilityLabel={t.mind.level(n)}
            onPress={() => setLevel(n)}
            style={[
              styles.levelDot,
              {
                backgroundColor:
                  n <= level ? withAlpha(theme.accent, 0.25 + (n / 10) * 0.75) : 'transparent',
                borderColor: n === level ? theme.text : theme.border,
              },
            ]}
          >
            <ThemedText
              type="label"
              style={n <= level && n > 6 ? { color: theme.onAccent } : undefined}
            >
              {String(n)}
            </ThemedText>
          </PressScale>
        ))}
      </View>
      <View style={styles.between}>
        <ThemedText type="label" themeColor="textSecondary">
          {t.mind.lighter}
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {t.mind.stronger}
        </ThemedText>
      </View>
      <TextInput
        accessibilityLabel={t.mind.note}
        placeholder={t.mind.notePlaceholder}
        placeholderTextColor={theme.textSecondary}
        value={note}
        onChangeText={setNote}
        multiline
        maxLength={500}
        style={[
          styles.note,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: withAlpha(theme.backgroundElement, 0.62),
          },
        ]}
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button label={t.mind.save} primary onPress={() => void save()} />
        </View>
        <Button label={t.mind.cancel} onPress={onCancel} />
      </View>
    </Panel>
  );
}

function SkillCard({
  skill,
  open,
  onToggle,
}: {
  skill: Skill;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  const s = t.mind.skills[skill];
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={onToggle}
      style={[styles.skill, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}
    >
      <ThemedText style={styles.strong}>{s.name}</ThemedText>
      <ThemedText type="label" themeColor="textSecondary">
        {s.short}
      </ThemedText>
      {open
        ? s.steps.map((step, i) => (
            <ThemedText key={i} style={styles.step}>
              {`${i + 1}. ${step}`}
            </ThemedText>
          ))
        : null}
    </PressScale>
  );
}

/** Right after logging: help first if needed, then a skill to try and "what helped". */
function TryNow({
  just,
  mind,
  onClose,
}: {
  just: { id: string; kinds: MomentKind[]; level: number };
  mind: Mind;
  onClose: () => void;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  const options = suggestSkills(
    just.kinds,
    just.level,
    mind.data.moments.filter((m) => m.id !== just.id),
  ).slice(0, 4);
  const [skill, setSkill] = useState<Skill | undefined>(options[0]);
  const helped = mind.data.moments.find((m) => m.id === just.id)?.helped ?? [];
  return (
    <>
      {needsHelpLines(just) ? <HelpCard /> : null}
      <Panel>
        <PanelTitle
          icon="sparkle"
          right={
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={t.mind.cancel}
              onPress={onClose}
              style={styles.close}
            >
              <Icon name="plus" size={18} color={theme.textSecondary} />
            </PressScale>
          }
        >
          {t.mind.tryNow}
        </PanelTitle>
        <View style={styles.wrap}>
          {options.map((s) => (
            <Chip
              key={s}
              label={t.mind.skills[s].name}
              on={skill === s}
              onPress={() => setSkill(s)}
            />
          ))}
        </View>
        {skill ? <SkillCard skill={skill} open onToggle={() => undefined} /> : null}
        <ThemedText type="label" themeColor="textSecondary">
          {t.mind.didItHelp}
        </ThemedText>
        <View style={styles.wrap}>
          {options.map((s) => (
            <Chip
              key={s}
              role="checkbox"
              label={t.mind.skills[s].name}
              on={helped.includes(s)}
              onPress={() =>
                void markHelped(
                  just.id,
                  helped.includes(s) ? helped.filter((x) => x !== s) : [...helped, s],
                )
              }
            />
          ))}
        </View>
      </Panel>
    </>
  );
}

function MomentRow({ m }: { m: Moment }) {
  const { t } = useStrings();
  const theme = useTheme();
  const hard = !m.kinds.includes('good');
  return (
    <View style={styles.moment}>
      <View style={styles.rail}>
        <View
          style={[
            styles.dot,
            { backgroundColor: hard ? withAlpha(theme.accent, 0.3 + m.level * 0.07) : theme.tint2 },
          ]}
        >
          <Icon name={hard ? 'heart' : 'sun'} size={14} color={theme.onAccent} />
        </View>
        <View style={[styles.line, { backgroundColor: theme.border }]} />
      </View>
      <View style={[styles.flex, styles.momentBody]}>
        <View style={styles.between}>
          <ThemedText style={[styles.strong, styles.flex]}>
            {m.kinds.map((k) => t.mind.kinds[k]).join(' · ')}
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {clock(m.minute)}
          </ThemedText>
        </View>
        <View style={styles.row}>
          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View
              style={[styles.fill, { width: `${m.level * 10}%`, backgroundColor: theme.accent }]}
            />
          </View>
          <ThemedText type="label" themeColor="textSecondary">
            {t.mind.level(m.level)}
          </ThemedText>
        </View>
        {m.note ? <ThemedText>{m.note}</ThemedText> : null}
        {m.helped.length > 0 ? (
          <ThemedText type="label" themeColor="textSecondary">
            {`${m.helped.map((s) => t.mind.skills[s].name).join(', ')} · ${t.mind.helped}`}
          </ThemedText>
        ) : null}
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={`${t.mind.remove} ${clock(m.minute)}`}
          onPress={() => void forgetMoment(m.id)}
          style={styles.remove}
        >
          <Icon name="bin" size={14} color={theme.textSecondary} />
        </PressScale>
      </View>
    </View>
  );
}

function TodayPanel({ mind, stretch }: { mind: Mind; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle
        icon="clock"
        right={
          <ThemedText type="label" themeColor="textSecondary">
            {formatDate(mind.today)}
          </ThemedText>
        }
      >
        {t.mind.today}
      </PanelTitle>
      {mind.todays.length === 0 ? (
        <ThemedText themeColor="textSecondary">{t.mind.nothingToday}</ThemedText>
      ) : null}
      {mind.todays.map((m) => (
        <MomentRow key={m.id} m={m} />
      ))}
      {mind.yesterday.strongest ? (
        <View style={[styles.yesterday, { borderColor: theme.border }]}>
          <ThemedText type="label">
            {t.mind.yesterday(mind.yesterday.count, mind.yesterday.strongest.level)}
          </ThemedText>
        </View>
      ) : null}
    </Panel>
  );
}

function WeekPanel({ mind }: { mind: Mind }) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <Panel>
      <PanelTitle icon="chart">{t.mind.week}</PanelTitle>
      <View style={styles.bars}>
        {mind.week.map((d) => (
          <View
            key={d.date}
            style={styles.barCol}
            accessible
            accessibilityLabel={`${formatDate(d.date)}: ${d.level ? t.mind.level(d.level) : '—'}`}
          >
            <View style={styles.barSpace}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${Math.max(6, d.level * 10)}%`,
                    backgroundColor: d.level ? theme.accent : theme.border,
                  },
                ]}
              />
            </View>
            <ThemedText type="label" themeColor="textSecondary">
              {t.homeChores.shortDays[(new Date(`${d.date}T12:00:00`).getDay() + 6) % 7]}
            </ThemedText>
          </View>
        ))}
      </View>
      <ThemedText type="label" themeColor="textSecondary">
        {t.mind.weekHint}
      </ThemedText>
    </Panel>
  );
}

function HelpsPanel({ mind }: { mind: Mind }) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <Panel>
      <PanelTitle icon="leaf">{t.mind.helpedMost}</PanelTitle>
      {mind.helped.length === 0 ? (
        <ThemedText themeColor="textSecondary">{t.mind.helpedNone}</ThemedText>
      ) : null}
      {mind.helped.map((h) => (
        <View key={h.skill} style={[styles.helpRow, { borderTopColor: theme.border }]}>
          <ThemedText style={styles.flex}>{t.mind.skills[h.skill].name}</ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {t.mind.times(h.times)}
          </ThemedText>
        </View>
      ))}
    </Panel>
  );
}

function SkillsPanel({ stretch }: { stretch?: boolean }) {
  const { t } = useStrings();
  const [open, setOpen] = useState<Skill | null>(null);
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="brain">{t.mind.tabs.skills}</PanelTitle>
      {SKILLS.map((s) => (
        <SkillCard
          key={s}
          skill={s}
          open={open === s}
          onToggle={() => setOpen(open === s ? null : s)}
        />
      ))}
    </Panel>
  );
}

/** Mind (spec 007): log a moment, get help and a skill to try, look back gently. */
export function MindScreen({ startLogging = false }: { startLogging?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const mind = useMind();
  const wide = useWide();
  const three = useDeskColumns() === 3;
  const [tab, setTab] = useState<Tab>('moments');
  const [logging, setLogging] = useState(startLogging);
  const [just, setJust] = useState<{ id: string; kinds: MomentKind[]; level: number } | null>(null);

  const helpLine = (
    <PressScale
      key="line"
      accessibilityRole="link"
      onPress={() => call('3114')}
      style={styles.helpLine}
    >
      <Icon name="shield" size={16} color={theme.accent} />
      <ThemedText type="label" themeColor="textSecondary">
        {t.mind.helpLine}
      </ThemedText>
    </PressScale>
  );
  const top: ReactNode = logging ? (
    <LogForm
      key="form"
      onSaved={(m) => {
        setLogging(false);
        setJust(m);
      }}
      onCancel={() => setLogging(false)}
    />
  ) : just ? (
    <TryNow key={just.id} just={just} mind={mind} onClose={() => setJust(null)} />
  ) : (
    <Button
      key="log"
      label={t.mind.logMoment}
      primary
      icon="plus"
      onPress={() => setLogging(true)}
    />
  );
  const talk =
    mind.crisisDays >= 3 ? (
      <View key="talk" style={[styles.talk, { backgroundColor: withAlpha(theme.accent, 0.12) }]}>
        <ThemedText>{t.mind.talkCard}</ThemedText>
      </View>
    ) : null;
  const disclaimer = (
    <ThemedText key="disc" type="label" themeColor="textSecondary">
      {t.mind.notTherapy}
    </ThemedText>
  );

  if (!mind.loaded)
    return (
      <Screen title={t.mind.title} tint="tint3">
        {null}
      </Screen>
    );

  if (!wide) {
    const tabs: Tab[] = ['moments', 'skills', 'calm'];
    return (
      <Screen title={t.mind.title} subtitle={t.mind.subtitle(mind.todays.length)} tint="tint3">
        {helpLine}
        <View
          accessibilityRole="tablist"
          style={[styles.tabs, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}
        >
          {tabs.map((k) => (
            <PressScale
              key={k}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === k }}
              onPress={() => setTab(k)}
              style={[styles.tab, tab === k && { backgroundColor: theme.accent }]}
            >
              <ThemedText
                type="label"
                style={[styles.strong, tab === k && { color: theme.onAccent }]}
              >
                {t.mind.tabs[k]}
              </ThemedText>
            </PressScale>
          ))}
        </View>
        {tab === 'moments' ? (
          <>
            {top}
            {talk}
            <TodayPanel mind={mind} />
            <WeekPanel mind={mind} />
            <HelpsPanel mind={mind} />
          </>
        ) : null}
        {tab === 'skills' ? <SkillsPanel /> : null}
        {tab === 'calm' ? (
          <>
            <BreathingGuide />
            <BubbleWrap />
          </>
        ) : null}
        {disclaimer}
      </Screen>
    );
  }

  const columns: ReactNode[][] = three
    ? [
        [helpLine, top, talk, <TodayPanel key="today" mind={mind} stretch />],
        [
          <WeekPanel key="week" mind={mind} />,
          <HelpsPanel key="helps" mind={mind} />,
          <BreathingGuide key="breath" />,
          <BubbleWrap key="bubbles" stretch />,
        ],
        [<SkillsPanel key="skills" stretch />, disclaimer],
      ]
    : [
        [
          helpLine,
          top,
          talk,
          <TodayPanel key="today" mind={mind} />,
          <WeekPanel key="week" mind={mind} />,
          <HelpsPanel key="helps" mind={mind} />,
          <BubbleWrap key="bubbles" stretch />,
        ],
        [<BreathingGuide key="breath" />, <SkillsPanel key="skills" stretch />, disclaimer],
      ];
  return (
    <Screen title={t.mind.title} subtitle={t.mind.subtitle(mind.todays.length)} tint="tint3">
      <View style={styles.deskRow}>
        {columns.map((column, i) => (
          <View key={i} style={styles.column}>
            {column}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  strong: { fontWeight: 600 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: {
    minHeight: 50,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: { borderRadius: 28, padding: 18, gap: 10 },
  helpButton: { minHeight: 48, borderRadius: 18, paddingHorizontal: 14, justifyContent: 'center' },
  helpLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
    minHeight: 32,
  },
  levels: { flexDirection: 'row', gap: 4 },
  levelDot: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    minHeight: 70,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  skill: { borderRadius: 20, padding: 14, gap: 4 },
  step: { fontSize: 15, lineHeight: 21 },
  close: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  moment: { flexDirection: 'row', gap: 12 },
  rail: { width: 30, alignItems: 'center' },
  dot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, minHeight: 12 },
  momentBody: { gap: 4, paddingBottom: 12 },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  remove: { alignSelf: 'flex-start', paddingVertical: 4 },
  yesterday: { borderWidth: 1, borderRadius: 20, padding: 12 },
  bars: { flexDirection: 'row', gap: 6, height: 110 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barSpace: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 6 },
  helpRow: { flexDirection: 'row', alignItems: 'center', minHeight: 40, borderTopWidth: 1 },
  talk: { borderRadius: 22, padding: 14 },
  tabs: { flexDirection: 'row', borderRadius: 20, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  deskRow: { flexDirection: 'row', gap: 14, alignItems: 'stretch' },
  column: { flex: 1, gap: 14, minWidth: 0 },
});
