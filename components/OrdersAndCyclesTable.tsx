import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import type { OrdersAndCyclesData } from '../utils/api';

interface OrdersAndCyclesTableProps {
  data: OrdersAndCyclesData[];
}

export function OrdersAndCyclesTable({ data }: OrdersAndCyclesTableProps) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        No orders and cycles data available
      </div>
    );
  }

  return (
    <ScrollArea className="h-[500px] rounded-md border">
      <Table>
        <TableHeader className="sticky top-0 bg-white dark:bg-slate-950 z-10">
          <TableRow>
            <TableHead className="w-[250px]">Timestamp (UTC)</TableHead>
            <TableHead className="text-right">Orders Taken</TableHead>
            <TableHead className="text-right">Cycles Proven</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, index) => (
            <TableRow key={index}>
              <TableCell className="font-mono text-sm">{row.timestamp}</TableCell>
              <TableCell className="text-right">{row.ordersTaken.toLocaleString()}</TableCell>
              <TableCell className="text-right">{row.cyclesProven.toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}