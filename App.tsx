import { useState, useEffect } from 'react';
import { RefreshCw, Copy, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { toast } from 'sonner@2.0.3';
import { Toaster } from './components/ui/sonner';
import { OrdersAndCyclesTable } from './components/OrdersAndCyclesTable';
import { CollateralBalanceCards } from './components/CollateralBalanceCards';
import { ChartsSection } from './components/ChartsSection';
import { fetchAllMonitoringData, type OrdersAndCyclesData, type CollateralData } from './utils/api';
import { Alert, AlertDescription, AlertTitle } from './components/ui/alert';
import { Skeleton } from './components/ui/skeleton';

export default function App() {
  const [ordersData, setOrdersData] = useState<OrdersAndCyclesData[]>([]);
  const [collateralData, setCollateralData] = useState<CollateralData[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch data on initial load
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError(null);
      const data = await fetchAllMonitoringData();
      setOrdersData(data.orders.data);
      setCollateralData(data.collateral.data);
      setLastUpdate(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      toast.error('Failed to load data');
      console.error('Error fetching data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      setError(null);
      const data = await fetchAllMonitoringData();
      setOrdersData(data.orders.data);
      setCollateralData(data.collateral.data);
      setLastUpdate(new Date());
      toast.success('Data refreshed successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh data';
      setError(errorMessage);
      toast.error('Failed to refresh data');
      console.error('Error refreshing data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const copyTableData = (type: 'orders' | 'collateral') => {
    let text = '';
    
    if (type === 'orders') {
      text = 'Timestamp\tOrders Taken\tCycles Proven\n';
      ordersData.forEach(row => {
        text += `${row.timestamp}\t${row.ordersTaken}\t${row.cyclesProven}\n`;
      });
    } else {
      text = 'Timestamp\tProver 1\tProver 2\tProver 3\n';
      collateralData.forEach(row => {
        text += `${row.timestamp}\t${row.prover1}\t${row.prover2}\t${row.prover3}\n`;
      });
    }
    
    navigator.clipboard.writeText(text);
    toast.success('Data copied to clipboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <Toaster />
      
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-slate-900 dark:text-slate-100">Boundless Explorer Monitor</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                Real-time monitoring of orders, cycles, and collateral balances
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Last Updated</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {lastUpdate ? lastUpdate.toLocaleString('en-US', { 
                    timeZone: 'UTC',
                    dateStyle: 'short',
                    timeStyle: 'medium'
                  }) + ' UTC' : 'N/A'}
                </p>
              </div>
              <Button 
                onClick={handleRefresh} 
                disabled={isRefreshing}
                size="sm"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Connection Error</AlertTitle>
            <AlertDescription>
              {error} - Make sure the backend is running at the configured API endpoint.
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="orders">Orders & Cycles</TabsTrigger>
              <TabsTrigger value="collateral">Collateral</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>System Status</CardTitle>
                    <CardDescription>
                      Data collection intervals: Orders/Cycles every 2 hours • Collateral every 15 minutes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <p className="text-sm text-emerald-900 dark:text-emerald-100">Orders & Cycles</p>
                          <p className="text-xs text-emerald-700 dark:text-emerald-300">Active - 2hr interval</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                        <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <p className="text-sm text-blue-900 dark:text-blue-100">Collateral Monitoring</p>
                          <p className="text-xs text-blue-700 dark:text-blue-300">Active - 15min interval</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <CollateralBalanceCards data={collateralData} />
                <ChartsSection ordersData={ordersData} collateralData={collateralData} />
              </div>
            </TabsContent>

            {/* Orders & Cycles Tab */}
            <TabsContent value="orders" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Orders Taken & Cycles Proven</CardTitle>
                      <CardDescription>
                        Data scraped every 2 hours at UTC intervals (6:00, 8:00, 10:00, etc.)
                      </CardDescription>
                    </div>
                    <Button 
                      onClick={() => copyTableData('orders')}
                      variant="outline"
                      size="sm"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy for Spreadsheet
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <OrdersAndCyclesTable data={ordersData} />
                </CardContent>
              </Card>
              
              <ChartsSection ordersData={ordersData} collateralData={collateralData} showOnlyOrders />
            </TabsContent>

            {/* Collateral Tab */}
            <TabsContent value="collateral" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Collateral Balance - All Provers</CardTitle>
                      <CardDescription>
                        Prover collateral balances monitored every 15 minutes
                      </CardDescription>
                    </div>
                    <Button 
                      onClick={() => copyTableData('collateral')}
                      variant="outline"
                      size="sm"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy for Spreadsheet
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <CollateralBalanceCards data={collateralData} showTable />
                </CardContent>
              </Card>
              
              <ChartsSection ordersData={ordersData} collateralData={collateralData} showOnlyCollateral />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
