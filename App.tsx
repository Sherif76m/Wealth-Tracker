import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Holding = {
  symbol: string;
  name: string;
  shares: number;
  price: number;
  change: number;
  sector: string;
  color: string;
};

type WatchItem = {
  symbol: string;
  name: string;
  price: string;
  change: number;
};

const holdings: Holding[] = [
  { symbol: 'VOO', name: 'Vanguard S&P 500', shares: 18.5, price: 514.28, change: 1.8, sector: 'Index ETF', color: '#227C70' },
  { symbol: 'AAPL', name: 'Apple', shares: 24, price: 198.42, change: -0.7, sector: 'Technology', color: '#D45B4F' },
  { symbol: 'MSFT', name: 'Microsoft', shares: 11, price: 456.19, change: 0.9, sector: 'Technology', color: '#4C6FFF' },
  { symbol: 'SCHD', name: 'Dividend Equity', shares: 72, price: 82.76, change: 0.4, sector: 'Dividend ETF', color: '#D99A2B' },
];

const watchlist: WatchItem[] = [
  { symbol: 'NVDA', name: 'Nvidia', price: '$173.90', change: 2.4 },
  { symbol: 'JPM', name: 'JPMorgan Chase', price: '$248.11', change: -0.3 },
  { symbol: 'VNQ', name: 'Real Estate ETF', price: '$91.45', change: 0.6 },
];

const activity = [
  { action: 'Dividend', detail: 'SCHD quarterly payout', amount: '+$84.24' },
  { action: 'Buy', detail: '2.5 shares of VOO', amount: '-$1,285.70' },
  { action: 'Deposit', detail: 'Recurring contribution', amount: '+$750.00' },
];

const periods = ['1D', '1W', '1M', '1Y'];

const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

export default function App() {
  const [period, setPeriod] = useState('1M');
  const [tab, setTab] = useState<'holdings' | 'watchlist'>('holdings');
  const [modalVisible, setModalVisible] = useState(false);
  const [draftSymbol, setDraftSymbol] = useState('');
  const [draftAmount, setDraftAmount] = useState('');

  const portfolioValue = useMemo(
    () => holdings.reduce((total, item) => total + item.shares * item.price, 0),
    [],
  );

  const topMover = holdings.reduce((leader, item) => (item.change > leader.change ? item : leader), holdings[0]);

  return (
    <SafeAreaView style={styles.shell}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>Portfolio</Text>
            <Text style={styles.title}>NestInvest</Text>
          </View>
          <Pressable style={styles.iconButton} onPress={() => setModalVisible(true)} accessibilityLabel="Add transaction">
            <Text style={styles.iconButtonText}>+</Text>
          </Pressable>
        </View>

        <View style={styles.summaryPanel}>
          <Text style={styles.panelLabel}>Total balance</Text>
          <Text style={styles.balance}>{money(portfolioValue)}</Text>
          <View style={styles.gainRow}>
            <Text style={styles.gainPill}>+$1,284.12</Text>
            <Text style={styles.gainText}>+4.8% this {period.toLowerCase()}</Text>
          </View>

          <View style={styles.chart}>
            {[42, 58, 52, 72, 64, 82, 76, 92].map((height, index) => (
              <View key={index} style={[styles.chartBar, { height }]} />
            ))}
          </View>

          <View style={styles.periodRow}>
            {periods.map((item) => (
              <Pressable
                key={item}
                style={[styles.periodButton, period === item && styles.periodButtonActive]}
                onPress={() => setPeriod(item)}
              >
                <Text style={[styles.periodText, period === item && styles.periodTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.metricGrid}>
          <Metric label="Cash" value="$3,420" helper="Ready to invest" tone="mint" />
          <Metric label="Yield" value="3.2%" helper="Est. annual" tone="gold" />
          <Metric label="Risk" value="Balanced" helper="72/100 score" tone="coral" />
          <Metric label="Top mover" value={topMover.symbol} helper={`+${topMover.change}% today`} tone="blue" />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Allocation</Text>
          <Text style={styles.sectionAction}>Rebalance</Text>
        </View>
        <View style={styles.allocationCard}>
          {holdings.map((item) => {
            const value = item.shares * item.price;
            const share = Math.round((value / portfolioValue) * 100);
            return (
              <View key={item.symbol} style={styles.allocationRow}>
                <View style={styles.allocationLabel}>
                  <View style={[styles.swatch, { backgroundColor: item.color }]} />
                  <Text style={styles.allocationName}>{item.sector}</Text>
                </View>
                <View style={styles.track}>
                  <View style={[styles.trackFill, { width: `${share}%`, backgroundColor: item.color }]} />
                </View>
                <Text style={styles.allocationValue}>{share}%</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.tabRow}>
          <Pressable style={[styles.tab, tab === 'holdings' && styles.tabActive]} onPress={() => setTab('holdings')}>
            <Text style={[styles.tabText, tab === 'holdings' && styles.tabTextActive]}>Holdings</Text>
          </Pressable>
          <Pressable style={[styles.tab, tab === 'watchlist' && styles.tabActive]} onPress={() => setTab('watchlist')}>
            <Text style={[styles.tabText, tab === 'watchlist' && styles.tabTextActive]}>Watchlist</Text>
          </Pressable>
        </View>

        {tab === 'holdings' ? (
          <View style={styles.list}>
            {holdings.map((item) => (
              <HoldingRow key={item.symbol} item={item} />
            ))}
          </View>
        ) : (
          <View style={styles.list}>
            {watchlist.map((item) => (
              <WatchRow key={item.symbol} item={item} />
            ))}
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Activity</Text>
          <Text style={styles.sectionAction}>View all</Text>
        </View>
        <View style={styles.activityCard}>
          {activity.map((item) => (
            <View key={`${item.action}-${item.detail}`} style={styles.activityRow}>
              <View>
                <Text style={styles.activityAction}>{item.action}</Text>
                <Text style={styles.activityDetail}>{item.detail}</Text>
              </View>
              <Text style={[styles.activityAmount, item.amount.startsWith('+') ? styles.positiveText : styles.negativeText]}>
                {item.amount}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New transaction</Text>
              <Pressable onPress={() => setModalVisible(false)} style={styles.closeButton} accessibilityLabel="Close">
                <Text style={styles.closeButtonText}>x</Text>
              </Pressable>
            </View>
            <Text style={styles.inputLabel}>Ticker</Text>
            <TextInput
              value={draftSymbol}
              onChangeText={setDraftSymbol}
              autoCapitalize="characters"
              placeholder="VOO"
              style={styles.input}
              placeholderTextColor="#8A8F98"
            />
            <Text style={styles.inputLabel}>Amount</Text>
            <TextInput
              value={draftAmount}
              onChangeText={setDraftAmount}
              keyboardType="decimal-pad"
              placeholder="500"
              style={styles.input}
              placeholderTextColor="#8A8F98"
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.secondaryButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.primaryButton}
                onPress={() => {
                  setDraftSymbol('');
                  setDraftAmount('');
                  setModalVisible(false);
                }}
              >
                <Text style={styles.primaryButtonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Metric({ label, value, helper, tone }: { label: string; value: string; helper: string; tone: 'mint' | 'gold' | 'coral' | 'blue' }) {
  return (
    <View style={[styles.metricCard, styles[`${tone}Metric`]]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

function HoldingRow({ item }: { item: Holding }) {
  const value = item.shares * item.price;
  const positive = item.change >= 0;

  return (
    <View style={styles.rowCard}>
      <View style={styles.symbolBadge}>
        <Text style={styles.symbolBadgeText}>{item.symbol.slice(0, 2)}</Text>
      </View>
      <View style={styles.rowMain}>
        <Text style={styles.rowTitle}>{item.symbol}</Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>{item.name}</Text>
      </View>
      <View style={styles.rowNumbers}>
        <Text style={styles.rowValue}>{money(value)}</Text>
        <Text style={[styles.rowChange, positive ? styles.positiveText : styles.negativeText]}>
          {positive ? '+' : ''}{item.change}%
        </Text>
      </View>
    </View>
  );
}

function WatchRow({ item }: { item: WatchItem }) {
  const positive = item.change >= 0;

  return (
    <View style={styles.rowCard}>
      <View style={styles.watchBadge}>
        <Text style={styles.watchBadgeText}>{item.symbol.slice(0, 2)}</Text>
      </View>
      <View style={styles.rowMain}>
        <Text style={styles.rowTitle}>{item.symbol}</Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>{item.name}</Text>
      </View>
      <View style={styles.rowNumbers}>
        <Text style={styles.rowValue}>{item.price}</Text>
        <Text style={[styles.rowChange, positive ? styles.positiveText : styles.negativeText]}>
          {positive ? '+' : ''}{item.change}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: '#F7F3EA',
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: '#697077',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    color: '#1D252C',
    fontSize: 28,
    fontWeight: '800',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D252C',
  },
  iconButtonText: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 31,
    fontWeight: '500',
  },
  summaryPanel: {
    borderRadius: 8,
    padding: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DED0',
  },
  panelLabel: {
    color: '#697077',
    fontWeight: '700',
    fontSize: 13,
  },
  balance: {
    color: '#1D252C',
    fontSize: 42,
    fontWeight: '900',
    marginTop: 6,
  },
  gainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  gainPill: {
    backgroundColor: '#E4F4EC',
    color: '#176B54',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontWeight: '800',
    overflow: 'hidden',
  },
  gainText: {
    color: '#697077',
    fontWeight: '700',
  },
  chart: {
    height: 118,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 9,
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E1D5',
  },
  chartBar: {
    flex: 1,
    minWidth: 20,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: '#227C70',
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  periodButton: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: '#F4EFE6',
  },
  periodButtonActive: {
    backgroundColor: '#1D252C',
  },
  periodText: {
    color: '#5C646D',
    fontWeight: '800',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  metricCard: {
    width: '48.5%',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
  },
  mintMetric: {
    backgroundColor: '#EAF7F1',
    borderColor: '#C9E7D9',
  },
  goldMetric: {
    backgroundColor: '#FFF4D9',
    borderColor: '#EAD39A',
  },
  coralMetric: {
    backgroundColor: '#FFEAE4',
    borderColor: '#F0C9BE',
  },
  blueMetric: {
    backgroundColor: '#EBF0FF',
    borderColor: '#C9D5FF',
  },
  metricLabel: {
    color: '#66717A',
    fontWeight: '800',
    fontSize: 12,
  },
  metricValue: {
    color: '#1D252C',
    fontWeight: '900',
    fontSize: 20,
    marginTop: 8,
  },
  metricHelper: {
    color: '#66717A',
    fontWeight: '700',
    fontSize: 12,
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#1D252C',
    fontSize: 20,
    fontWeight: '900',
  },
  sectionAction: {
    color: '#227C70',
    fontWeight: '900',
  },
  allocationCard: {
    borderRadius: 8,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DED0',
    gap: 12,
  },
  allocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  allocationLabel: {
    width: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  allocationName: {
    color: '#35414A',
    fontSize: 12,
    fontWeight: '800',
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EEE7DC',
    overflow: 'hidden',
  },
  trackFill: {
    height: 8,
    borderRadius: 4,
  },
  allocationValue: {
    width: 34,
    textAlign: 'right',
    color: '#35414A',
    fontSize: 12,
    fontWeight: '900',
  },
  tabRow: {
    flexDirection: 'row',
    padding: 4,
    marginTop: 22,
    borderRadius: 8,
    backgroundColor: '#EEE7DC',
  },
  tab: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    color: '#697077',
    fontWeight: '900',
  },
  tabTextActive: {
    color: '#1D252C',
  },
  list: {
    gap: 10,
    marginTop: 12,
  },
  rowCard: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DED0',
  },
  symbolBadge: {
    width: 46,
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E4F4EC',
  },
  symbolBadgeText: {
    color: '#176B54',
    fontWeight: '900',
  },
  watchBadge: {
    width: 46,
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4D9',
  },
  watchBadgeText: {
    color: '#8D6316',
    fontWeight: '900',
  },
  rowMain: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    color: '#1D252C',
    fontSize: 16,
    fontWeight: '900',
  },
  rowSubtitle: {
    color: '#697077',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
  rowNumbers: {
    alignItems: 'flex-end',
  },
  rowValue: {
    color: '#1D252C',
    fontSize: 15,
    fontWeight: '900',
  },
  rowChange: {
    fontSize: 13,
    fontWeight: '900',
    marginTop: 3,
  },
  positiveText: {
    color: '#176B54',
  },
  negativeText: {
    color: '#C5483E',
  },
  activityCard: {
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DED0',
  },
  activityRow: {
    minHeight: 62,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0E9DE',
  },
  activityAction: {
    color: '#1D252C',
    fontWeight: '900',
  },
  activityDetail: {
    color: '#697077',
    fontWeight: '700',
    marginTop: 3,
  },
  activityAmount: {
    fontWeight: '900',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(29, 37, 44, 0.38)',
  },
  modalCard: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: {
    color: '#1D252C',
    fontSize: 22,
    fontWeight: '900',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4EFE6',
  },
  closeButtonText: {
    color: '#1D252C',
    fontSize: 18,
    fontWeight: '900',
  },
  inputLabel: {
    color: '#35414A',
    fontWeight: '900',
    marginBottom: 7,
  },
  input: {
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D8D0C3',
    paddingHorizontal: 12,
    marginBottom: 14,
    color: '#1D252C',
    fontSize: 16,
    fontWeight: '700',
    backgroundColor: '#FBF8F2',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4EFE6',
  },
  secondaryButtonText: {
    color: '#35414A',
    fontWeight: '900',
  },
  primaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D252C',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
});
