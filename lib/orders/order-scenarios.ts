export interface OrderStatus {
  hasValidOrder: boolean;
  totalOrders: number;
  totalSampleOrders: number;
  totalNonSampleOrders: number;
  hasAnyNonSample: boolean;
  isFirstNonSample: boolean;
  latestOrderIsSample?: boolean;
  orderDetails?: {
    order_number: string;
    orderId: string;
    created_at: string;
    total_price: string;
    currency: string;
    isSample: boolean;
  } | null;
  allOrders?: Array<{
    order_number: string;
    orderId: string;
    created_at: string;
    total_price: string;
    currency: string;
    isSample: boolean;
  }>;
}

export type OrderScenario = 
  | 'single_real_order'      // 1 order, no sample
  | 'single_sample_order'    // 1 order, is sample
  | 'multiple_all_sample'    // >1 orders, all sample
  | 'multiple_first_real'    // >1 orders, exactly 1 non-sample (first real order)
  | 'multiple_returning';    // >1 orders, more than 1 non-sample (returning customer)

export interface OrderScenarioResult {
  scenario: OrderScenario;
  message: string;
  showTimeline: boolean;
  showOrdersButton: boolean;
}

export function resolveOrderScenario(orderStatus: OrderStatus): OrderScenarioResult {
  const { totalOrders, totalNonSampleOrders, hasAnyNonSample, isFirstNonSample, latestOrderIsSample } = orderStatus;

  // Scenario 1: 1 order, no sample
  if (totalOrders === 1 && totalNonSampleOrders === 1) {
    return {
      scenario: 'single_real_order',
      message: 'We zijn begonnen met de productie van jouw eigen merk',
      showTimeline: true,
      showOrdersButton: false
    };
  }

  // Scenario 3: 1 order, is sample
  if (totalOrders === 1 && totalNonSampleOrders === 0) {
    return {
      scenario: 'single_sample_order',
      message: 'Bedankt voor je sample order!',
      showTimeline: false,
      showOrdersButton: false
    };
  }

  // Scenario 4: >1 orders, all sample
  if (totalOrders > 1 && !hasAnyNonSample) {
    return {
      scenario: 'multiple_all_sample',
      message: 'Bedankt voor je sample order!',
      showTimeline: false,
      showOrdersButton: true
    };
  }

  // Scenario 5: >1 orders, exactly 1 non-sample AND that non-sample is the latest order
  // This is truly their first real order among samples
  if (totalOrders > 1 && isFirstNonSample && !latestOrderIsSample) {
    return {
      scenario: 'multiple_first_real',
      message: 'Je bestelling wordt verwerkt met jouw bestaande merknaam',
      showTimeline: true,
      showOrdersButton: true
    };
  }

  // Scenario 2: >1 orders, at least 1 non-sample (returning customer)
  // This covers: multiple non-sample orders OR latest is sample with older real order(s)
  if (totalOrders > 1 && hasAnyNonSample) {
    return {
      scenario: 'multiple_returning',
      message: 'Je bestelling wordt verwerkt met jouw bestaande merknaam',
      showTimeline: false,
      showOrdersButton: true
    };
  }

  // Fallback (should not happen with valid orders)
  return {
    scenario: 'single_real_order',
    message: 'Je bestelling wordt verwerkt',
    showTimeline: true,
    showOrdersButton: false
  };
}
