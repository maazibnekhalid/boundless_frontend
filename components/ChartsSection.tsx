import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { OrdersAndCyclesData, CollateralData } from '../utils/api';

interface ChartsSectionProps {
  ordersData: OrdersAndCyclesData[];
  collateralData: CollateralData[];
  showOnlyOrders?: boolean;
  showOnlyCollateral?: boolean;
}

export function ChartsSection({ ordersData, collateralData, showOnlyOrders, showOnlyCollateral }: ChartsSectionProps) {
  // Format data for charts
  const ordersChartData = ordersData.map(item => ({
    time: item.timestamp.split(' ')[1].slice(0, 5), // Extract HH:MM
    orders: item.ordersTaken,
    cycles: item.cyclesProven,
  }));

  const collateralChartData = collateralData.slice(-16).map(item => ({
    time: item.timestamp.split(' ')[1].slice(0, 5), // Extract HH:MM
    'Prover 1': Math.round(item.prover1),
    'Prover 2': Math.round(item.prover2),
    'Prover 3': Math.round(item.prover3),
  }));

  if (showOnlyOrders) {
    return (
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Orders Taken Trend</CardTitle>
            <CardDescription>2-hour interval view</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={ordersChartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))' 
                  }} 
                />
                <Legend />
                <Line type="monotone" dataKey="orders" stroke="hsl(217, 91%, 60%)" strokeWidth={2} name="Orders Taken" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cycles Proven Trend</CardTitle>
            <CardDescription>2-hour interval view</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ordersChartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))' 
                  }} 
                />
                <Legend />
                <Bar dataKey="cycles" fill="hsl(142, 71%, 45%)" name="Cycles Proven" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showOnlyCollateral) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Collateral Balance Trends</CardTitle>
          <CardDescription>15-minute interval view (last 4 hours)</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={collateralChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="time" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))' 
                }} 
              />
              <Legend />
              <Line type="monotone" dataKey="Prover 1" stroke="hsl(217, 91%, 60%)" strokeWidth={2} />
              <Line type="monotone" dataKey="Prover 2" stroke="hsl(271, 81%, 56%)" strokeWidth={2} />
              <Line type="monotone" dataKey="Prover 3" stroke="hsl(142, 71%, 45%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders & Cycles Overview</CardTitle>
          <CardDescription>Last 24 hours</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ordersChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="time" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))' 
                }} 
              />
              <Legend />
              <Line type="monotone" dataKey="orders" stroke="hsl(217, 91%, 60%)" strokeWidth={2} name="Orders" />
              <Line type="monotone" dataKey="cycles" stroke="hsl(142, 71%, 45%)" strokeWidth={2} name="Cycles" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Collateral Balances</CardTitle>
          <CardDescription>Last 4 hours</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={collateralChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="time" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))' 
                }} 
              />
              <Legend />
              <Line type="monotone" dataKey="Prover 1" stroke="hsl(217, 91%, 60%)" strokeWidth={2} />
              <Line type="monotone" dataKey="Prover 2" stroke="hsl(271, 81%, 56%)" strokeWidth={2} />
              <Line type="monotone" dataKey="Prover 3" stroke="hsl(142, 71%, 45%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}