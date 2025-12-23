import React from 'react';
import { Info, Calculator, Target } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const AlgorithmInfo = () => {
  return (
    <Card className="border-slate-200 bg-gradient-to-br from-slate-50 to-white">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
          <Info className="h-5 w-5 text-sky-600" />
          Алгоритмы расчёта
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="centroid" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span>Центроид (геометрический центр)</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>
                <strong>Центроид</strong> — это геометрический центр плоской фигуры. 
                Для полигона вычисляется как среднее арифметическое координат всех вершин.
              </p>
              <div className="bg-slate-100 p-3 rounded-lg font-mono text-sm">
                <p>Cx = (1/n) × Σxi</p>
                <p>Cy = (1/n) × Σyi</p>
              </div>
              <p className="text-sm">
                где n — количество вершин, xi и yi — координаты i-й вершины.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="centerOfMass" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span>Центр масс</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>
                <strong>Центр масс</strong> — точка, в которой можно считать сосредоточенной 
                всю массу фигуры. Учитывает распределение площади полигона.
              </p>
              <div className="bg-slate-100 p-3 rounded-lg font-mono text-sm">
                <p>Cx = (1/6A) × Σ(xi + xi+1)(xi×yi+1 - xi+1×yi)</p>
                <p>Cy = (1/6A) × Σ(yi + yi+1)(xi×yi+1 - xi+1×yi)</p>
              </div>
              <p className="text-sm">
                где A — площадь полигона (формула площади Гаусса).
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="difference" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-slate-500" />
                <span>В чём разница?</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>
                Для <strong>выпуклых полигонов</strong> правильной формы (квадрат, круг) 
                оба метода дают одинаковый результат.
              </p>
              <p>
                Для <strong>сложных полигонов</strong> с вогнутостями результаты могут отличаться:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Центроид учитывает только вершины</li>
                <li>Центр масс учитывает всю площадь фигуры</li>
              </ul>
              <p className="text-sm bg-sky-50 p-2 rounded">
                Для населённых пунктов со сложными границами центр масс обычно даёт более точный «интуитивный» центр.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default AlgorithmInfo;
