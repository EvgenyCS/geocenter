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
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span>Центроид (географический центр)</span>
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

          <AccordionItem value="algorithm" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-slate-500" />
                <span>Как это работает?</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Вы вводите название населённого пункта</li>
                <li>Система получает границы через OpenStreetMap API</li>
                <li>Границы представляются как полигон (многоугольник)</li>
                <li>Вычисляется центроид полигона с помощью библиотеки Turf.js</li>
                <li>Результат отображается на карте</li>
              </ol>
              <p className="text-sm bg-sky-50 p-2 rounded mt-3">
                Центроид — это точка, которая является «центром тяжести» фигуры, 
                если бы она была вырезана из однородного материала.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="usage" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-slate-500" />
                <span>Применение</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>Географический центр применяется для:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Планирования размещения объектов инфраструктуры</li>
                <li>Определения оптимальной точки для логистики</li>
                <li>Геодезических и картографических задач</li>
                <li>Статистического анализа территорий</li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default AlgorithmInfo;
