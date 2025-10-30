import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { CollateralData } from '../utils/api';

interface CollateralBalanceCardsProps {
  data: CollateralData[];
  showTable?: boolean;
}

export function CollateralBalanceCards({ data, showTable = false }: CollateralBalanceCardsProps) {
  // Handle empty data
  if (!data || data.length === 0) {
    return showTable ? (
      <div className="text-center py-8 text-slate-500">No collateral data available</div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
                Prover {i}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-slate-500">No data</div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const latestData = data[data.length - 1];
  const previousData = data.length > 1 ? data[data.length - 2] : latestData;

  const calculateChange = (current: number, previous: number) => {
    const change = current - previous;
    const percentChange = ((change / previous) * 100).toFixed(2);
    return { change, percentChange };
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-emerald-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-slate-400" />;
  };

  const provers = [
    { id: 'prover1', name: 'Prover 1', current: latestData.prover1, previous: previousData.prover1, color: 'blue' },
    { id: 'prover2', name: 'Prover 2', current: latestData.prover2, previous: previousData.prover2, color: 'purple' },
    { id: 'prover3', name: 'Prover 3', current: latestData.prover3, previous: previousData.prover3, color: 'emerald' },
  ];

  if (showTable) {
    return (
      <ScrollArea className="h-[500px] rounded-md border">
        <Table>
          <TableHeader className="sticky top-0 bg-white dark:bg-slate-950 z-10">
            <TableRow>
              <TableHead className="w-[250px]">Timestamp (UTC)</TableHead>
              <TableHead className="text-right">Prover 1</TableHead>
              <TableHead className="text-right">Prover 2</TableHead>
              <TableHead className="text-right">Prover 3</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-mono text-sm">{row.timestamp}</TableCell>
                <TableCell className="text-right">{row.prover1.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                <TableCell className="text-right">{row.prover2.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                <TableCell className="text-right">{row.prover3.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {provers.map((prover) => {
        const { change, percentChange } = calculateChange(prover.current, prover.previous);
        
        return (
          <Card key={prover.id}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
                {prover.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl">
                  {prover.current.toLocaleString(undefined, { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  })}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {getTrendIcon(change)}
                  <span className={change > 0 ? 'text-emerald-600' : change < 0 ? 'text-red-600' : 'text-slate-400'}>
                    {change > 0 ? '+' : ''}{change.toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })} ({percentChange}%)
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Since last update
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}