/** Formes échangées avec l'API « planning ». */

/** Devises proposées : celles des statistiques. */
export const PLAN_CURRENCIES: { [code: string]: number } = { XOF: 5, GMD: 6 };

export type ExpenseNature = 'fixed' | 'marketing' | 'exceptional';

export const EXPENSE_NATURES: { value: ExpenseNature, label: string }[] = [
  { value: 'fixed', label: 'Fixe' },
  { value: 'marketing', label: 'Publicité et promotion' },
  { value: 'exceptional', label: 'Exceptionnelle' },
];

export interface Hypotheses {
  sales_count: number;
  basket: number;
  margin_rate: number;
  variable_rate: number;
  opening_days: number;
  collection_rate: number;
  recovered_debts: number;
  /** null : on rachète ce que l'on vend. */
  purchases: number | null;
}

export interface ExpenseLine {
  category_id: number | null;
  name: string;
  nature: ExpenseNature;
  amount: number;
}

export interface Variation {
  sales_pct: number;
  basket_pct: number;
  expenses_pct: number;
  collection_points: number;
}

export interface SellerShare {
  id: number;
  share: number;
}

export interface Promotion {
  name: string;
  from: string | null;
  to: string | null;
  budget: number;
}

export interface ProductTarget {
  id: number;
  quantity: number;
}

export interface PlanData {
  objective: number | null;
  hypotheses: Hypotheses;
  expenses: ExpenseLine[];
  opening_cash: number | null;
  min_cash: number | null;
  variations: { prudent: Variation, optimistic: Variation };
  sellers: SellerShare[];
  /** Délai des fournisseurs qui n'en ont pas, et jours de ventes qu'une commande doit couvrir. */
  stock: { delay_days: number, cover_days: number };
  product_targets: ProductTarget[];
  promotions: Promotion[];
  notes: { highlight: string };
}

export interface Target {
  objective: number;
  reached: boolean;
  gap: number;
  needed_sales: number | null;
  needed_sales_per_day: number | null;
  extra_sales: number | null;
  needed_basket: number | null;
}

export interface Projection {
  sales_count: number;
  basket: number;
  collection_rate: number;
  revenue: number;
  cost_of_goods: number;
  gross_margin: number;
  variable_costs: number;
  fixed: number;
  marketing: number;
  exceptional: number;
  operating_costs: number;
  result: number;
  contribution_rate: number;
  break_even: number | null;
  break_even_sales: number | null;
  break_even_sales_per_day: number | null;
  cash: { inflow: number, purchases: number, outflow: number, net: number };
  target: Target | null;
}

export interface SellerTarget {
  id: number;
  name: string;
  share: number;
  amount: number | null;
}

/** Ce que l'API recalcule à chaque modification : chiffres, trois scénarios, objectifs des vendeurs. */
export interface Figures {
  projection: Projection;
  scenarios: { prudent: Projection, realistic: Projection, optimistic: Projection };
  seller_targets: SellerTarget[];
}

export interface ReferenceMonth {
  month: string;
  label: string;
  sales_count: number;
  amount: number;
  basket: number | null;
  days: number;
}

export interface Proposals {
  available: boolean;
  months: ReferenceMonth[];
  sources: string;
  sales_count: number | null;
  basket: number | null;
  margin_rate: number | null;
  estimated_cost_share: number | null;
  opening_days: number | null;
  variable_rate: number | null;
  collection_rate: number | null;
  recovered_debts: number | null;
  purchases: number | null;
  expenses: ExpenseLine[];
  sellers: { id: number, name: string, share: number }[];
  last_year: { label: string, sales_count: number, amount: number } | null;
  unclassified: { id: number, name: string }[];
}

/** Ce que le mois précédent a décidé de corriger. */
export interface PreviousReview {
  label: string;
  corrections: string;
}

export interface PlanOverview extends Figures {
  month: string;
  month_label: string;
  currency: { id: number, code: string };
  saved: boolean;
  closed: boolean;
  needs_classification: boolean;
  cash_hint: number;
  previous_review: PreviousReview | null;
  /** Nom des articles qui ont un objectif (identifiant → nom). */
  product_names: { [id: number]: string };
  data: PlanData;
  proposals: Proposals;
}

export interface CashMonth {
  month: string;
  label: string;
  type: 'actual' | 'plan' | 'estimate';
  inflow: number;
  outflow: number;
  opening: number;
  net: number;
  closing: number;
  below_minimum: boolean;
  prudent_closing: number;
  optimistic_closing: number;
}

export interface Cashflow {
  month: string;
  currency: { id: number, code: string };
  opening_cash: number;
  min_cash: number | null;
  months: CashMonth[];
  first_below_minimum: string | null;
}

export interface NatureCategory {
  id: number;
  name: string;
  nature: string | null;
  expenses: number;
}

export interface Natures {
  categories: NatureCategory[];
  natures: { key: string, label: string }[];
  unclassified: number;
}

export interface FollowActual {
  sales_count: number;
  basket: number;
  revenue: number;
  cost_of_goods: number;
  gross_margin: number;
  margin_rate: number | null;
  estimated_cost_share: number;
  variable_costs: number;
  fixed: number;
  marketing: number;
  exceptional: number;
  purchases: number;
  result: number;
  cash_in: number;
  cash_out: number;
  elapsed_days: number;
  days_in_month: number;
}

export interface FollowPlanned {
  sales_count: number;
  basket: number;
  revenue: number;
  margin_rate: number;
  result: number;
  variable_costs: number;
  fixed: number;
  marketing: number;
  exceptional: number;
  cash_in: number;
  cash_out: number;
}

export interface FollowWeek {
  from: string;
  to: string;
  label: string;
  days: number;
  sales_count: number;
  revenue: number;
  target: number | null;
  status: 'past' | 'current' | 'future';
}

export interface FollowSeller {
  id: number;
  name: string;
  target: number | null;
  sales_count: number;
  revenue: number;
  percent: number | null;
}

export interface FollowExpense {
  name: string;
  nature: string | null;
  planned: number;
  actual: number | null;
  over: boolean;
}

export interface FollowPace {
  target_to_date: number;
  ahead: number;
  remaining: number;
  reached: boolean;
  remaining_days: number;
  remaining_open_days: number;
  per_open_day: number | null;
  sales_left: number;
  basket: number;
}

/** Suivi d'un mois : le réalisé face au prévu. */
export interface Follow {
  month: string;
  month_label: string;
  currency: { id: number, code: string };
  saved: boolean;
  closed: boolean;
  /** Chiffres figés à la clôture. */
  frozen: boolean;
  closed_at: string | null;
  can_close: boolean;
  objective: number | null;
  planned: FollowPlanned;
  actual: FollowActual;
  expenses: FollowExpense[];
  weeks: FollowWeek[];
  sellers: FollowSeller[];
  pace: FollowPace | null;
  products: FollowProduct[];
  promotions: Promotion[];
  review: { why: string, corrections: string };
}

export interface FollowProduct {
  id: number;
  name: string;
  target: number;
  actual: number;
  percent: number | null;
}

export type StockStatus = 'order' | 'slow' | 'overstock' | 'new' | 'ok';

export interface StockItem {
  id: number;
  name: string;
  reference: string | null;
  supplier: string | null;
  stock: number;
  minimum: number;
  delay: number;
  velocity: number | null;
  cover_days: number | null;
  reorder_point: number | null;
  order_by: string | null;
  order_now: boolean;
  quantity: number;
  carton_size: number;
  cartons: number | null;
  unit_cost: number | null;
  cost: number | null;
  margin_rate: number | null;
  last_sale: string | null;
  days_since_sale: number | null;
  tied: number | null;
  pieces: number;
  status: StockStatus;
  included: boolean | null;
}

export interface StockSummary {
  to_order: number;
  order_total: number;
  included: number;
  included_total: number;
  postponed: number;
  budget: number | null;
  slow: number;
  overstock: number;
  tied_total: number;
  out_of_stock: number;
}

export interface StockPlan {
  month: string;
  currency: { id: number, code: string };
  items: StockItem[];
  summary: StockSummary;
  settings: { delay_days: number, cover_days: number, budget: number | null };
}

export type ArticleGroup = 'star' | 'volume' | 'push' | 'watch';

export interface Article {
  id: number;
  name: string;
  pieces: number;
  revenue: number;
  margin: number;
  margin_rate: number | null;
  velocity: number;
  stock: number;
  cover_days: number | null;
  group: ArticleGroup | null;
}

export interface Pair {
  first: string;
  second: string;
  orders: number;
  share: number;
}

export interface Activity {
  orders: number;
  weekdays: { label: string, sales_count: number }[];
  hours: { label: string, sales_count: number }[];
  busiest_day: string | null;
  busiest_hours: string | null;
  months: { month: string, sales_count: number, revenue: number }[];
  months_of_history: number;
  seasonal: string;
  since: string | null;
}

export interface ProductsAnalysis {
  window_days: number;
  currency: { id: number, code: string };
  sold: number;
  articles: Article[];
  groups: { [group: string]: { count: number, articles: Article[] } };
  to_push: Article[];
  top_sellers: Article[];
  least_profitable: Article[];
  pairs: Pair[];
  activity: Activity;
}
