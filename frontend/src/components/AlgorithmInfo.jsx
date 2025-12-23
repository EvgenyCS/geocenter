import React from 'react';
import { Info, Calculator } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const AlgorithmInfo = () => {
  return (
    <Card className="border-slate-200 bg-gradient-to-br from-slate-50 to-white">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
          <Info className="h-5 w-5 text-sky-600" />
          Алгоритм расчёта
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="centroid" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span>Формула Шелковского (Shoelace)</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>
                <strong>Центроид</strong> вычисляется как центр тяжести полигона 
                с учётом его площади по формуле Шелковского:
              </p>
              <div className="bg-slate-100 p-3 rounded-lg font-mono text-xs space-y-1">
                <p>A = ½ × Σ(xᵢyᵢ₊₁ - xᵢ₊₁yᵢ)</p>
                <p>Cx = (1/6A) × Σ(xᵢ + xᵢ₊₁)(xᵢyᵢ₊₁ - xᵢ₊₁yᵢ)</p>
                <p>Cy = (1/6A) × Σ(yᵢ + yᵢ₊₁)(xᵢyᵢ₊₁ - xᵢ₊₁yᵢ)</p>
              </div>
              <p className="text-sm">
                где A — площадь полигона, (xᵢ, yᵢ) — координаты i-й вершины.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="multipolygon" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-slate-500" />
                <span>MultiPolygon (сложные границы)</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>
                Для территорий с несколькими частями (MultiPolygon) 
                вычисляется <strong>взвешенный центроид</strong>:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Вычисляем центроид каждого полигона</li>
                <li>Вычисляем площадь каждого полигона</li>
                <li>Итоговый центр = средневзвешенное по площади</li>
              </ol>
              <div className="bg-slate-100 p-3 rounded-lg font-mono text-xs">
                <p>C = Σ(Cᵢ × Aᵢ) / Σ(Aᵢ)</p>
              </div>
              <p className="text-sm">
                Это гарантирует, что большие части территории 
                сильнее влияют на положение центра.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="visualization" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-slate-500" />
                <span>Визуализация на карте</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span><strong>Оранжевые точки</strong> — выборка вершин полигона</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 border-t-2 border-dashed border-red-500"></div>
                  <span><strong>Красные линии</strong> — связь вершин с центроидом</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span><strong>Красная точка</strong> — центроид (центр тяжести)</span>
                </div>
              </div>
              <p className="text-sm bg-sky-50 p-2 rounded mt-2">
                Центроид — это точка равновесия: если вырезать фигуру из картона, 
                она будет балансировать на этой точке.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default AlgorithmInfo;
