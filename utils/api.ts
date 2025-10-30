// API service for Boundless Explorer backend
// Backend base URL - update this to match your Go backend endpoint
const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:8080/api';

export interface OrdersAndCyclesData {
  timestamp: string;
  ordersTaken: number;
  cyclesProven: number;
}

export interface CollateralData {
  timestamp: string;
  prover1: number;
  prover2: number;
  prover3: number;
}

export interface OrdersAndCyclesResponse {
  data: OrdersAndCyclesData[];
  lastUpdated: string;
}

export interface CollateralResponse {
  data: CollateralData[];
  lastUpdated: string;
}

/**
 * Fetch orders taken and cycles proven data
 * Backend should scrape from Boundless explorer every 2 hours
 * Endpoint: GET /api/orders-cycles
 */
export async function fetchOrdersAndCycles(): Promise<OrdersAndCyclesResponse> {
  const response = await fetch(`${API_BASE_URL}/orders-cycles`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch orders and cycles: ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * Fetch collateral balance for all provers
 * Backend should scrape from ETH contract every 15 minutes
 * Endpoint: GET /api/collateral
 */
export async function fetchCollateralBalances(): Promise<CollateralResponse> {
  const response = await fetch(`${API_BASE_URL}/collateral`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch collateral balances: ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * Fetch all monitoring data at once
 * Endpoint: GET /api/monitoring
 */
export async function fetchAllMonitoringData() {
  const [ordersData, collateralData] = await Promise.all([
    fetchOrdersAndCycles(),
    fetchCollateralBalances(),
  ]);
  
  return {
    orders: ordersData,
    collateral: collateralData,
  };
}