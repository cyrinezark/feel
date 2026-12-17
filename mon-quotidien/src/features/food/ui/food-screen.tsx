import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { Icon } from '@/components/icon';
import { Panel, PanelTitle } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { Screen, useDeskColumns } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { DepthSwitch } from '@/features/profile/ui/depth-switch';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { rankIdeas, share, type Stock } from '../domain';
import { MealTicks } from './meal-ticks';
import {
  drink,
  eat,
  groceryAdd,
  groceryBought,
  pantryAdd,
  pantryRemove,
  pantryTap,
  saveFoodGoals,
  uneat,
  useFood,
} from './use-food';

type Food = ReturnType<typeof useFood>;
type Tab = 'meals' | 'pantry' | 'groceries';

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  onSubmit,
  flex = 1,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  onSubmit?: () => void;
  flex?: number;
}) {
  const theme = useTheme();
  return (
    <View style={{ flex, gap: 4 }}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        keyboardType={keyboardType}
        onSubmitEditing={onSubmit}
        maxLength={60}
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: withAlpha(theme.backgroundElement, 0.62),
          },
        ]}
      />
    </View>
  );
}

function Pill({
  label,
  onPress,
  primary,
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
        styles.pill,
        primary
          ? { backgroundColor: theme.accent, borderColor: theme.accent }
          : { borderColor: theme.border },
      ]}
    >
      <ThemedText type="label" style={[styles.strong, primary && { color: theme.onAccent }]}>
        {label}
      </ThemedText>
    </PressScale>
  );
}

/** Add something with one line, or one tap on a food eaten before. */
function AddRow({
  label,
  placeholder,
  button,
  onAdd,
}: {
  label: string;
  placeholder: string;
  button: string;
  onAdd: (name: string) => void;
}) {
  const [name, setName] = useState('');
  const add = () => {
    if (!name.trim()) return;
    onAdd(name);
    setName('');
  };
  return (
    <View style={styles.addRow}>
      <Field
        label={label}
        value={name}
        onChange={setName}
        placeholder={placeholder}
        onSubmit={add}
      />
      <View style={styles.addButton}>
        <Pill label={button} primary onPress={add} />
      </View>
    </View>
  );
}

function Bar({ name, value, part }: { name: string; value: string; part: number }) {
  const theme = useTheme();
  return (
    <View style={styles.barBlock} accessible accessibilityLabel={`${name}: ${value}`}>
      <View style={styles.between}>
        <ThemedText>{name}</ThemedText>
        <ThemedText themeColor="textSecondary">{value}</ThemedText>
      </View>
      <View style={[styles.track, { backgroundColor: theme.border }]}>
        <View style={[styles.fill, { width: `${part * 100}%`, backgroundColor: theme.accent }]} />
      </View>
    </View>
  );
}

function TotalsPanel({ f }: { f: Food }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  const { totals, goals } = f;
  return (
    <View style={[styles.soft, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}>
      <PanelTitle icon="bowl">{c.soFar}</PanelTitle>
      <Bar
        name={c.energy}
        value={goals.kcal ? c.ofGoal(c.kcal(totals.kcal), c.kcal(goals.kcal)) : c.kcal(totals.kcal)}
        part={share(totals.kcal, goals.kcal)}
      />
      <Bar
        name={c.protein}
        value={
          goals.protein
            ? c.ofGoal(c.grams(totals.protein), c.grams(goals.protein))
            : c.grams(totals.protein)
        }
        part={share(totals.protein, goals.protein)}
      />
      <WaterBlock f={f} />
    </View>
  );
}

/** Water glasses with + and −, in light and detailed mode. */
function WaterBlock({ f }: { f: Food }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  const { totals, goals } = f;
  return (
    <>
      <Bar
        name={c.water}
        value={c.glasses(totals.water, goals.water)}
        part={share(totals.water, goals.water)}
      />
      <View style={styles.glasses}>
        {Array.from({ length: goals.water }, (_, i) => (
          <View
            key={i}
            style={[
              styles.glass,
              {
                borderColor: theme.accent,
                backgroundColor: i < totals.water ? theme.accent : 'transparent',
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.row}>
        <Pill label={c.addGlass} primary onPress={() => void drink(1)} />
        {totals.water > 0 ? (
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={c.removeGlass}
            onPress={() => void drink(-1)}
            style={[styles.pill, { borderColor: theme.border }]}
          >
            <ThemedText type="label">−</ThemedText>
          </PressScale>
        ) : null}
      </View>
    </>
  );
}

/** Light mode (spec 033): "did you eat?", one tap per meal, and water. No numbers. */
function MealsPanel({ f }: { f: Food }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  return (
    <View style={[styles.soft, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}>
      <PanelTitle icon="bowl">{c.didYouEat}</PanelTitle>
      <MealTicks meals={f.meals} />
      <PanelTitle icon="drop">{c.waterTitle}</PanelTitle>
      <WaterBlock f={f} />
    </View>
  );
}

function AddFoodPanel({ f }: { f: Food }) {
  const { t } = useStrings();
  const c = t.food;
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const add = () => {
    if (!name.trim()) return;
    void eat(name, Number(kcal.replace(',', '.')) || 0, Number(protein.replace(',', '.')) || 0);
    setName('');
    setKcal('');
    setProtein('');
  };
  return (
    <Panel>
      <PanelTitle icon="plus">{c.addFood}</PanelTitle>
      <Field
        label={c.foodName}
        value={name}
        onChange={setName}
        placeholder={c.foodPlaceholder}
        onSubmit={add}
      />
      <View style={styles.row}>
        <Field
          label={c.kcalLabel}
          value={kcal}
          onChange={setKcal}
          keyboardType="numeric"
          onSubmit={add}
        />
        <Field
          label={c.proteinLabel}
          value={protein}
          onChange={setProtein}
          keyboardType="numeric"
          onSubmit={add}
        />
      </View>
      <Pill label={c.add} primary onPress={add} />
      {f.recent.length > 0 ? (
        <>
          <ThemedText type="label" themeColor="textSecondary">
            {c.again}
          </ThemedText>
          <View style={styles.wrap}>
            {f.recent.map((e) => (
              <Pill
                key={e.id}
                label={`+ ${e.name}`}
                onPress={() => void eat(e.name, e.kcal, e.protein)}
              />
            ))}
          </View>
        </>
      ) : null}
    </Panel>
  );
}

function EatenPanel({ f, stretch }: { f: Food; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="check">{c.eaten}</PanelTitle>
      {f.eaten.length === 0 ? (
        <ThemedText themeColor="textSecondary">{c.nothingEaten}</ThemedText>
      ) : null}
      {f.eaten.map((e) => (
        <View key={e.id} style={[styles.line, { borderTopColor: theme.border }]}>
          <ThemedText style={styles.flex} numberOfLines={1}>
            {e.name}
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {`${c.kcal(e.kcal)} · ${c.grams(e.protein)}`}
          </ThemedText>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={c.remove(e.name)}
            onPress={() => void uneat(e.id)}
            style={styles.icon}
          >
            <Icon name="bin" size={16} color={theme.textSecondary} />
          </PressScale>
        </View>
      ))}
    </Panel>
  );
}

function GoalsPanel({ f, stretch }: { f: Food; stretch?: boolean }) {
  const { t } = useStrings();
  const c = t.food;
  const [kcal, setKcal] = useState(f.goals.kcal ? String(f.goals.kcal) : '');
  const [protein, setProtein] = useState(f.goals.protein ? String(f.goals.protein) : '');
  const [water, setWater] = useState(String(f.goals.water));
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="sparkle">{c.goals}</PanelTitle>
      <ThemedText type="label" themeColor="textSecondary">
        {c.goalsHint}
      </ThemedText>
      <View style={styles.row}>
        <Field label={c.kcalGoal} value={kcal} onChange={setKcal} keyboardType="numeric" />
        <Field label={c.proteinGoal} value={protein} onChange={setProtein} keyboardType="numeric" />
        <Field label={c.waterGoal} value={water} onChange={setWater} keyboardType="numeric" />
      </View>
      <Pill
        label={c.saveGoals}
        onPress={() =>
          void saveFoodGoals({
            kcal: kcal.trim() ? Number(kcal) || null : null,
            protein: protein.trim() ? Number(protein) || null : null,
            water: Number(water) || 8,
          })
        }
      />
    </Panel>
  );
}

function IdeasPanel({ f, stretch }: { f: Food; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  const ideas = rankIdeas(c.mealIdeas, f.pantry, f.proteinLeft);
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="sparkle">{c.ideas}</PanelTitle>
      {ideas.length === 0 ? (
        <ThemedText themeColor="textSecondary">{c.ideasEmpty}</ThemedText>
      ) : null}
      {ideas.map(({ idea, have, of }) => (
        <View key={idea.name} style={[styles.idea, { borderColor: theme.border }]}>
          <View style={styles.between}>
            <ThemedText style={[styles.strong, styles.flex]}>{idea.name}</ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {c.minutes(idea.minutes)}
            </ThemedText>
          </View>
          <ThemedText type="label" themeColor="textSecondary">
            {`${c.uses(have, of)} · ~${c.grams(idea.protein)} ${c.protein.toLocaleLowerCase()}`}
          </ThemedText>
        </View>
      ))}
    </Panel>
  );
}

function PantryPanel({ f, stretch }: { f: Food; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  const tone = (s: Stock) =>
    s === 'have'
      ? withAlpha(theme.backgroundElement, 0.9)
      : s === 'low'
        ? theme.tint2
        : theme.accent;
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="basket">{c.tabs.pantry}</PanelTitle>
      <ThemedText type="label" themeColor="textSecondary">
        {c.pantryHint}
      </ThemedText>
      {f.pantry.items.length === 0 ? (
        <ThemedText themeColor="textSecondary">{c.pantryEmpty}</ThemedText>
      ) : null}
      {f.pantry.items.map((i) => (
        <View key={i.id} style={styles.pantryRow}>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={`${i.name}: ${c.stock[i.stock]}`}
            onPress={() => void pantryTap(i.id)}
            style={[styles.pantryItem, { borderColor: theme.border }]}
          >
            <ThemedText style={styles.flex} numberOfLines={1}>
              {i.name}
            </ThemedText>
            <View style={[styles.stock, { backgroundColor: tone(i.stock) }]}>
              <ThemedText
                type="label"
                style={i.stock === 'out' ? { color: theme.onAccent } : undefined}
              >
                {c.stock[i.stock]}
              </ThemedText>
            </View>
          </PressScale>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={t.food.remove(i.name)}
            onPress={() => void pantryRemove(i.id)}
            style={styles.icon}
          >
            <Icon name="bin" size={16} color={theme.textSecondary} />
          </PressScale>
        </View>
      ))}
      <AddRow
        label={c.pantryPlaceholder}
        placeholder={c.pantryPlaceholder}
        button={c.addPantry}
        onAdd={(n) => void pantryAdd(n)}
      />
    </Panel>
  );
}

function GroceriesPanel({ f, stretch }: { f: Food; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.food;
  return (
    <View style={[styles.hero, { backgroundColor: theme.hero }, stretch && styles.grow]}>
      <View style={styles.between}>
        <View style={styles.heroTitle}>
          <Icon name="basket" size={18} color={theme.heroInk} />
          <ThemedText style={[styles.strong, { color: theme.heroInk }]} accessibilityRole="header">
            {c.groceries}
          </ThemedText>
        </View>
        <ThemedText type="label" style={{ color: theme.heroMuted }}>
          {String(f.groceries.length)}
        </ThemedText>
      </View>
      {f.groceries.length === 0 ? (
        <ThemedText style={{ color: theme.heroMuted }}>{c.groceriesEmpty}</ThemedText>
      ) : null}
      {f.groceries.map((g) => (
        <PressScale
          key={g.id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: false }}
          accessibilityLabel={c.bought(g.name)}
          onPress={() => void groceryBought(g.id)}
          style={styles.grocery}
        >
          <View style={[styles.box, { borderColor: theme.heroMuted }]} />
          <ThemedText style={[styles.flex, { color: theme.heroInk }]}>{g.name}</ThemedText>
          <ThemedText type="label" style={{ color: theme.heroMuted }}>
            {c.why[g.why]}
          </ThemedText>
        </PressScale>
      ))}
      <View style={[styles.heroAdd, { backgroundColor: theme.background }]}>
        <AddRow
          label={c.groceryPlaceholder}
          placeholder={c.groceryPlaceholder}
          button={c.addGrocery}
          onAdd={(n) => void groceryAdd(n)}
        />
      </View>
      <ThemedText type="label" style={{ color: theme.heroMuted }}>
        {c.scanLater}
      </ThemedText>
    </View>
  );
}

/**
 * Food (spec 009): meals, pantry and groceries; all three side by side on a computer.
 * Light by default (spec 033): "did you eat?" and water; kcal and protein in detailed mode.
 */
export function FoodScreen() {
  const { t } = useStrings();
  const theme = useTheme();
  const f = useFood();
  const { detailed } = useProfile();
  const numbers = detailed('food');
  const wide = useWide();
  const three = useDeskColumns() === 3;
  const [tab, setTab] = useState<Tab>('meals');
  const c = t.food;
  const subtitle = !numbers
    ? c.lightSubtitle(f.meals.length, f.totals.water)
    : f.goals.kcal || f.goals.protein
      ? c.subtitle(
          f.goals.kcal ? c.kcal(f.goals.kcal) : '—',
          f.goals.protein ? c.grams(f.goals.protein) : '—',
        )
      : c.noGoals;

  if (!f.loaded)
    return (
      <Screen title={c.title} tint="tint1">
        {null}
      </Screen>
    );

  if (!wide) {
    const tabs: Tab[] = ['meals', 'pantry', 'groceries'];
    const parts: Record<Tab, ReactNode> = {
      meals: numbers ? (
        <>
          <TotalsPanel f={f} />
          <AddFoodPanel f={f} />
          <EatenPanel f={f} />
          <IdeasPanel f={f} />
          <GoalsPanel f={f} />
          <DepthSwitch part="food" />
        </>
      ) : (
        <>
          <MealsPanel f={f} />
          <IdeasPanel f={f} />
          <DepthSwitch part="food" />
        </>
      ),
      pantry: (
        <>
          <PantryPanel f={f} />
          <IdeasPanel f={f} />
        </>
      ),
      groceries: <GroceriesPanel f={f} />,
    };
    return (
      <Screen title={c.title} subtitle={subtitle} tint="tint1">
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
                {k === 'groceries' && f.groceries.length > 0
                  ? `${c.tabs[k]} · ${f.groceries.length}`
                  : c.tabs[k]}
              </ThemedText>
            </PressScale>
          ))}
        </View>
        {parts[tab]}
      </Screen>
    );
  }

  const light: ReactNode[][] = three
    ? [
        [<MealsPanel key="m" f={f} />, <DepthSwitch key="d" part="food" />],
        [<IdeasPanel key="i" f={f} stretch />],
        [<GroceriesPanel key="gr" f={f} />, <PantryPanel key="p" f={f} stretch />],
      ]
    : [
        [<MealsPanel key="m" f={f} />, <IdeasPanel key="i" f={f} stretch />],
        [
          <GroceriesPanel key="gr" f={f} />,
          <PantryPanel key="p" f={f} stretch />,
          <DepthSwitch key="d" part="food" />,
        ],
      ];
  const full: ReactNode[][] = three
    ? [
        [
          <TotalsPanel key="t" f={f} />,
          <EatenPanel key="e" f={f} />,
          <GoalsPanel key="g" f={f} stretch />,
        ],
        [<AddFoodPanel key="a" f={f} />, <IdeasPanel key="i" f={f} stretch />],
        [<GroceriesPanel key="gr" f={f} />, <PantryPanel key="p" f={f} stretch />],
      ]
    : [
        [
          <TotalsPanel key="t" f={f} />,
          <AddFoodPanel key="a" f={f} />,
          <EatenPanel key="e" f={f} />,
          <GoalsPanel key="g" f={f} stretch />,
        ],
        [
          <GroceriesPanel key="gr" f={f} />,
          <IdeasPanel key="i" f={f} />,
          <PantryPanel key="p" f={f} stretch />,
          <DepthSwitch key="d" part="food" />,
        ],
      ];
  const columns = numbers ? full : light;
  return (
    <Screen title={c.title} subtitle={subtitle} tint="tint1">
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
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  input: { height: 46, borderRadius: 16, borderWidth: 1, paddingHorizontal: 12, fontSize: 16 },
  pill: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  addButton: { paddingBottom: 3 },
  soft: { borderRadius: 30, padding: 20, gap: 10 },
  barBlock: { gap: 4 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  glasses: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  glass: { width: 22, height: 28, borderRadius: 6, borderWidth: 1.5 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, borderTopWidth: 1 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  idea: { borderWidth: 1, borderRadius: 20, padding: 14, gap: 4 },
  pantryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pantryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
  },
  stock: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  hero: { borderRadius: 28, padding: 18, gap: 10 },
  heroTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroAdd: { borderRadius: 18, padding: 10 },
  grocery: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5 },
  tabs: { flexDirection: 'row', borderRadius: 20, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  deskRow: { flexDirection: 'row', gap: 14, alignItems: 'stretch' },
  column: { flex: 1, gap: 14, minWidth: 0 },
});
