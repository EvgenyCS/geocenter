import React, { useState } from 'react';
import { MapPin, Copy, Check, Download, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const CoordinateDisplay = ({ label, coords, color, description }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    const text = `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${color === 'blue' ? 'border-blue-200 bg-blue-50' : 'border-red-200 bg-red-50'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${color === 'blue' ? 'bg-blue-500' : 'bg-red-500'}`} />
          <span className="font-semibold text-slate-800">{label}</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-4 w-4 text-slate-400 cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>{description}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={copyToClipboard}
          className="h-8 px-2 text-slate-600 hover:text-slate-800"
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className="text-xs text-slate-500 uppercase tracking-wide">Широта</span>
          <p className="text-lg font-mono font-medium text-slate-800">{coords.lat.toFixed(6)}</p>
        </div>
        <div>
          <span className="text-xs text-slate-500 uppercase tracking-wide">Долгота</span>
          <p className="text-lg font-mono font-medium text-slate-800">{coords.lng.toFixed(6)}</p>
        </div>
      </div>
    </div>
  );
};

const ResultsPanel = ({ cityName, centroid, centerOfMass, isLoading }) => {
  const [exportFormat, setExportFormat] = useState('json');

  const exportData = () => {
    const data = {
      city: cityName,
      timestamp: new Date().toISOString(),
      centroid: centroid ? { latitude: centroid.lat, longitude: centroid.lng } : null,
      centerOfMass: centerOfMass ? { latitude: centerOfMass.lat, longitude: centerOfMass.lng } : null
    };

    let content, filename, type;
    
    if (exportFormat === 'json') {
      content = JSON.stringify(data, null, 2);
      filename = `geographic_center_${cityName.replace(/\s+/g, '_')}.json`;
      type = 'application/json';
    } else {
      content = `Город,Тип центра,Широта,Долгота,Дата\n`;
      if (centroid) {
        content += `"${cityName}",Центроид,${centroid.lat.toFixed(6)},${centroid.lng.toFixed(6)},${new Date().toISOString()}\n`;
      }
      if (centerOfMass) {
        content += `"${cityName}",Центр масс,${centerOfMass.lat.toFixed(6)},${centerOfMass.lng.toFixed(6)},${new Date().toISOString()}\n`;
      }
      filename = `geographic_center_${cityName.replace(/\s+/g, '_')}.csv`;
      type = 'text/csv';
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!centroid && !centerOfMass && !isLoading) {
    return (
      <Card className="border-slate-200 bg-slate-50">
        <CardContent className="p-8 text-center">
          <MapPin className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg">Введите название населённого пункта для расчёта географического центра</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="border-slate-200">
        <CardContent className="p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-slate-200 rounded w-3/4"></div>
            <div className="h-24 bg-slate-200 rounded"></div>
            <div className="h-24 bg-slate-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl text-slate-800 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-sky-600" />
              {cityName}
            </CardTitle>
            <CardDescription className="mt-1">Географические центры населённого пункта</CardDescription>
          </div>
          <Badge variant="secondary" className="bg-sky-100 text-sky-700">Найдено</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {centroid && (
          <CoordinateDisplay
            label="Центроид"
            coords={centroid}
            color="blue"
            description="Геометрический центр полигона — точка пересечения всех линий симметрии фигуры."
          />
        )}
        
        {centerOfMass && (
          <CoordinateDisplay
            label="Центр масс"
            coords={centerOfMass}
            color="red"
            description="Центр масс полигона — точка, в которой сосредоточена вся масса фигуры при равномерном распределении."
          />
        )}

        <div className="pt-4 border-t border-slate-200">
          <Tabs value={exportFormat} onValueChange={setExportFormat} className="w-full">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Экспорт данных</span>
              <TabsList className="h-8">
                <TabsTrigger value="json" className="text-xs px-3">JSON</TabsTrigger>
                <TabsTrigger value="csv" className="text-xs px-3">CSV</TabsTrigger>
              </TabsList>
            </div>
          </Tabs>
          <Button
            onClick={exportData}
            variant="outline"
            className="w-full mt-3 border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Скачать координаты
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResultsPanel;
