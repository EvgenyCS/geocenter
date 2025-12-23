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
          <AccordionItem value="geometric" className="border-slate-200">
            <AccordionTrigger className="text-slate-700 hover:text-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span>Геометрический центр</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-slate-600 space-y-3">
              <p>
                <strong>Геометрический центр</strong> — это центр ограничивающего прямоугольника (bounding box).
                Вычисляется как точка пересечения диагоналей прямоугольника, который полностью охватывает территорию.
              </p>
              <div className="bg-slate-100 p-3 rounded-lg font-mono text-sm">
                <p>Cx = (minLng + maxLng) / 2</p>
                <p>Cy = (minLat + maxLat) / 2</p>
              </div>
              <p className="text-sm">
                где minLng, maxLng — минимальная и максимальная долгота, 
                minLat, maxLat — минимальная и максимальная широта границ территории.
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
                <li>Система получает границы территории из OpenStreetMap</li>
                <li>Определяется ограничивающий прямоугольник (bbox)</li>
                <li>Вычисляется центр bbox — точка пересечения диагоналей</li>
                <li>Результат отображается на карте</li>
              </ol>
              <div className="text-sm bg-sky-50 p-2 rounded mt-3">
                <strong>Визуализация:</strong>
                <ul className="list-disc list-inside mt-1">
                  <li>Оранжевый пунктир — ограничивающий прямоугольник</li>
                  <li>Красные линии — оси через центр</li>
                  <li>Красная точка — геометрический центр</li>
                </ul>
              </div>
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
              <p>Геометрический центр применяется для:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Определения центральной точки территории</li>
                <li>Планирования размещения объектов инфраструктуры</li>
                <li>Геодезических и картографических задач</li>
                <li>Оптимизации логистических маршрутов</li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default AlgorithmInfo;
