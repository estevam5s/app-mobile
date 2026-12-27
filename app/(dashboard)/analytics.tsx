import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

type AnalyticsTab = 'breakeven' | 'montecarlo' | 'churn';

export default function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('breakeven');

  const TABS: { id: AnalyticsTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { id: 'breakeven', label: 'Break-Even', icon: 'trending-up-outline' },
    { id: 'montecarlo', label: 'Monte Carlo', icon: 'dice-outline' },
    { id: 'churn', label: 'Churn', icon: 'people-outline' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => setActiveTab(tab.id)}
            activeOpacity={0.7}
          >
            <Ionicons name={tab.icon} size={16} color={activeTab === tab.id ? Colors.primaryLight : Colors.textMuted} />
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.activeTabLabel]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'breakeven' && <BreakEvenCalculator />}
      {activeTab === 'montecarlo' && <MonteCarloSimulator />}
      {activeTab === 'churn' && <ChurnAnalysis />}
    </ScrollView>
  );
}

function BreakEvenCalculator() {
  const [fixedCosts, setFixedCosts] = useState('');
  const [variableCostPerUnit, setVariableCostPerUnit] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [result, setResult] = useState<{ units: number; revenue: number; months: number } | null>(null);

  const calculate = () => {
    const fc = parseFloat(fixedCosts);
    const vc = parseFloat(variableCostPerUnit);
    const p = parseFloat(pricePerUnit);

    if (isNaN(fc) || isNaN(vc) || isNaN(p) || p <= vc) {
      Alert.alert('Erro', 'Verifique os valores. O preço deve ser maior que o custo variável.');
      return;
    }

    const contributionMargin = p - vc;
    const units = Math.ceil(fc / contributionMargin);
    const revenue = units * p;
    const months = Math.ceil(units / 100); // estimated

    setResult({ units, revenue, months });
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <View style={styles.section}>
      <Card style={styles.calculatorCard}>
        <Text style={styles.cardTitle}>Calculadora Break-Even</Text>
        <Text style={styles.cardSubtitle}>Descubra o ponto de equilíbrio do seu negócio</Text>

        <View style={styles.formGroup}>
          <Input
            label="Custos Fixos Mensais (R$)"
            value={fixedCosts}
            onChangeText={setFixedCosts}
            placeholder="Ex: 15000"
            keyboardType="numeric"
            leftIcon={<Ionicons name="cash-outline" size={18} color={Colors.textMuted} />}
          />
          <Input
            label="Custo Variável por Unidade (R$)"
            value={variableCostPerUnit}
            onChangeText={setVariableCostPerUnit}
            placeholder="Ex: 45"
            keyboardType="numeric"
            leftIcon={<Ionicons name="pricetag-outline" size={18} color={Colors.textMuted} />}
          />
          <Input
            label="Preço de Venda por Unidade (R$)"
            value={pricePerUnit}
            onChangeText={setPricePerUnit}
            placeholder="Ex: 120"
            keyboardType="numeric"
            leftIcon={<Ionicons name="wallet-outline" size={18} color={Colors.textMuted} />}
          />
          <Button label="Calcular Break-Even" onPress={calculate} fullWidth />
        </View>

        {result && (
          <LinearGradient
            colors={[`${Colors.success}20`, `${Colors.success}05`]}
            style={styles.resultCard}
          >
            <Text style={styles.resultTitle}>Resultado</Text>
            <View style={styles.resultGrid}>
              <View style={styles.resultItem}>
                <Text style={styles.resultValue}>{result.units.toLocaleString('pt-BR')}</Text>
                <Text style={styles.resultLabel}>Unidades necessárias</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: Colors.success }]}>{formatCurrency(result.revenue)}</Text>
                <Text style={styles.resultLabel}>Receita mínima</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: Colors.warning }]}>{result.months} meses</Text>
                <Text style={styles.resultLabel}>Estimativa de tempo</Text>
              </View>
            </View>
          </LinearGradient>
        )}
      </Card>
    </View>
  );
}

function MonteCarloSimulator() {
  const [minRevenue, setMinRevenue] = useState('');
  const [maxRevenue, setMaxRevenue] = useState('');
  const [minCosts, setMinCosts] = useState('');
  const [maxCosts, setMaxCosts] = useState('');
  const [simulations, setSimulations] = useState('1000');
  const [result, setResult] = useState<{
    profitMean: number;
    profitStd: number;
    breakEvenProb: number;
    p10: number;
    p50: number;
    p90: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = () => {
    setLoading(true);
    setTimeout(() => {
      const n = parseInt(simulations) || 1000;
      const minR = parseFloat(minRevenue) || 50000;
      const maxR = parseFloat(maxRevenue) || 150000;
      const minC = parseFloat(minCosts) || 30000;
      const maxC = parseFloat(maxCosts) || 80000;

      const profits: number[] = [];
      for (let i = 0; i < n; i++) {
        const rev = minR + Math.random() * (maxR - minR);
        const cost = minC + Math.random() * (maxC - minC);
        profits.push(rev - cost);
      }

      profits.sort((a, b) => a - b);
      const mean = profits.reduce((s, v) => s + v, 0) / n;
      const variance = profits.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
      const std = Math.sqrt(variance);
      const breakEvenProb = (profits.filter(p => p > 0).length / n) * 100;

      setResult({
        profitMean: mean,
        profitStd: std,
        breakEvenProb,
        p10: profits[Math.floor(n * 0.1)],
        p50: profits[Math.floor(n * 0.5)],
        p90: profits[Math.floor(n * 0.9)],
      });
      setLoading(false);
    }, 800);
  };

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <View style={styles.section}>
      <Card style={styles.calculatorCard}>
        <Text style={styles.cardTitle}>Simulação Monte Carlo</Text>
        <Text style={styles.cardSubtitle}>Modelagem probabilística de cenários</Text>

        <View style={styles.formGroup}>
          <View style={styles.rangeRow}>
            <Input label="Receita Mín (R$)" value={minRevenue} onChangeText={setMinRevenue} placeholder="50000" keyboardType="numeric" containerStyle={styles.halfInput} />
            <Input label="Receita Máx (R$)" value={maxRevenue} onChangeText={setMaxRevenue} placeholder="150000" keyboardType="numeric" containerStyle={styles.halfInput} />
          </View>
          <View style={styles.rangeRow}>
            <Input label="Custo Mín (R$)" value={minCosts} onChangeText={setMinCosts} placeholder="30000" keyboardType="numeric" containerStyle={styles.halfInput} />
            <Input label="Custo Máx (R$)" value={maxCosts} onChangeText={setMaxCosts} placeholder="80000" keyboardType="numeric" containerStyle={styles.halfInput} />
          </View>
          <Input
            label="Número de Simulações"
            value={simulations}
            onChangeText={setSimulations}
            placeholder="1000"
            keyboardType="numeric"
            leftIcon={<Ionicons name="repeat-outline" size={18} color={Colors.textMuted} />}
          />
          <Button label="Executar Simulação" onPress={runSimulation} loading={loading} fullWidth />
        </View>

        {result && (
          <View style={styles.mcResults}>
            <View style={styles.mcHeader}>
              <Text style={styles.resultTitle}>Resultados ({parseInt(simulations).toLocaleString()} simulações)</Text>
              <View style={[styles.probBadge, { backgroundColor: result.breakEvenProb > 70 ? Colors.successLight : Colors.warningLight }]}>
                <Text style={[styles.probText, { color: result.breakEvenProb > 70 ? Colors.success : Colors.warning }]}>
                  {result.breakEvenProb.toFixed(1)}% lucro
                </Text>
              </View>
            </View>
            <View style={styles.mcGrid}>
              {[
                { label: 'Lucro Médio', value: fmt(result.profitMean), color: result.profitMean > 0 ? Colors.success : Colors.error },
                { label: 'Desvio Padrão', value: fmt(result.profitStd), color: Colors.warning },
                { label: 'Pessimista (P10)', value: fmt(result.p10), color: Colors.error },
                { label: 'Mediano (P50)', value: fmt(result.p50), color: Colors.info },
                { label: 'Otimista (P90)', value: fmt(result.p90), color: Colors.success },
              ].map(item => (
                <View key={item.label} style={styles.mcItem}>
                  <Text style={[styles.mcValue, { color: item.color }]}>{item.value}</Text>
                  <Text style={styles.mcLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Card>
    </View>
  );
}

function ChurnAnalysis() {
  const [totalCustomers, setTotalCustomers] = useState('');
  const [lostCustomers, setLostCustomers] = useState('');
  const [avgRevenue, setAvgRevenue] = useState('');
  const [result, setResult] = useState<{
    churnRate: number;
    ltv: number;
    monthlyLoss: number;
    annualLoss: number;
  } | null>(null);

  const calculate = () => {
    const total = parseFloat(totalCustomers);
    const lost = parseFloat(lostCustomers);
    const revenue = parseFloat(avgRevenue);

    if (isNaN(total) || isNaN(lost) || total <= 0) {
      Alert.alert('Erro', 'Verifique os valores inseridos.');
      return;
    }

    const churnRate = (lost / total) * 100;
    const ltv = revenue / (churnRate / 100);
    const monthlyLoss = lost * revenue;
    const annualLoss = monthlyLoss * 12;

    setResult({ churnRate, ltv, monthlyLoss, annualLoss });
  };

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <View style={styles.section}>
      <Card style={styles.calculatorCard}>
        <Text style={styles.cardTitle}>Análise de Churn</Text>
        <Text style={styles.cardSubtitle}>Calcule a taxa de cancelamento e LTV</Text>

        <View style={styles.formGroup}>
          <Input
            label="Total de Clientes"
            value={totalCustomers}
            onChangeText={setTotalCustomers}
            placeholder="Ex: 500"
            keyboardType="numeric"
            leftIcon={<Ionicons name="people-outline" size={18} color={Colors.textMuted} />}
          />
          <Input
            label="Clientes Perdidos no Período"
            value={lostCustomers}
            onChangeText={setLostCustomers}
            placeholder="Ex: 25"
            keyboardType="numeric"
            leftIcon={<Ionicons name="person-remove-outline" size={18} color={Colors.textMuted} />}
          />
          <Input
            label="Receita Média por Cliente (R$)"
            value={avgRevenue}
            onChangeText={setAvgRevenue}
            placeholder="Ex: 299"
            keyboardType="numeric"
            leftIcon={<Ionicons name="cash-outline" size={18} color={Colors.textMuted} />}
          />
          <Button label="Analisar Churn" onPress={calculate} fullWidth />
        </View>

        {result && (
          <LinearGradient
            colors={[`${Colors.error}15`, `${Colors.error}05`]}
            style={styles.resultCard}
          >
            <Text style={styles.resultTitle}>Análise de Churn</Text>
            <View style={styles.resultGrid}>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: result.churnRate > 5 ? Colors.error : Colors.warning }]}>
                  {result.churnRate.toFixed(2)}%
                </Text>
                <Text style={styles.resultLabel}>Taxa de Churn</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: Colors.info }]}>{fmt(result.ltv)}</Text>
                <Text style={styles.resultLabel}>LTV por cliente</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: Colors.error }]}>{fmt(result.monthlyLoss)}</Text>
                <Text style={styles.resultLabel}>Perda mensal</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultValue, { color: Colors.error }]}>{fmt(result.annualLoss)}</Text>
                <Text style={styles.resultLabel}>Perda anual</Text>
              </View>
            </View>
          </LinearGradient>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.sm,
    gap: 6,
  },
  activeTab: {
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  activeTabLabel: {
    color: Colors.primaryLight,
  },
  section: {
    gap: Spacing.md,
  },
  calculatorCard: {
    gap: Spacing.md,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  cardSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: -Spacing.sm,
  },
  formGroup: {
    gap: Spacing.md,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  resultCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  resultTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  resultItem: {
    flex: 1,
    minWidth: '40%',
    alignItems: 'center',
    padding: Spacing.sm,
    backgroundColor: `${Colors.surface}80`,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resultValue: {
    color: Colors.primary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  resultLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginTop: 2,
  },
  mcResults: {
    gap: Spacing.sm,
  },
  mcHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  probBadge: {
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  probText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  mcGrid: {
    gap: Spacing.xs,
  },
  mcItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mcValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  mcLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
});
