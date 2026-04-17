"use client";
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Leaf, Factory, MapPinned, FlaskConical, TrendingUp, Recycle, Sprout, AlertTriangle } from 'lucide-react';

const regionalDefaults = {
  yeongcheon: {
    label: '영천시',
    crop: '과수',
    soil: '양토',
    ph: 6.2,
    rainfall: 58,
    temperature: 18,
    coffeeWaste: 72,
    woodWaste: 81,
    logistics: 82,
    target: '포도·복숭아 농가',
  },
  uiseong: {
    label: '의성군',
    crop: '밭작물',
    soil: '사양토',
    ph: 6.8,
    rainfall: 49,
    temperature: 17,
    coffeeWaste: 43,
    woodWaste: 91,
    logistics: 61,
    target: '마늘·양파 농가',
  },
  daegu: {
    label: '대구광역시',
    crop: '도시원예',
    soil: '혼합',
    ph: 6.5,
    rainfall: 51,
    temperature: 19,
    coffeeWaste: 95,
    woodWaste: 38,
    logistics: 93,
    target: '도시농업·원예시장',
  },
  pohang: {
    label: '포항시',
    crop: '채소',
    soil: '식양토',
    ph: 5.9,
    rainfall: 64,
    temperature: 17,
    coffeeWaste: 61,
    woodWaste: 55,
    logistics: 80,
    target: '시설채소 농가',
  },
};

const cropProfiles = {
  '과수': { nitrogen: 52, organic: 78, moisture: 45, growth: '착과 및 당도 향상' },
  '채소': { nitrogen: 63, organic: 70, moisture: 58, growth: '초기 생육 및 엽채 발달' },
  '밭작물': { nitrogen: 57, organic: 66, moisture: 50, growth: '뿌리 활착 및 수량 안정화' },
  '도시원예': { nitrogen: 48, organic: 80, moisture: 60, growth: '저취·친환경 소포장 제품' },
};

function scoreFormula({ coffeeWaste, woodWaste, logistics, ph, rainfall, temperature, crop }) {
  const cropFit = cropProfiles[crop] || cropProfiles['과수'];
  const phFit = Math.max(0, 100 - Math.abs(6.5 - ph) * 35);
  const climateFit = Math.min(100, (rainfall * 0.8) + (100 - Math.abs(18 - temperature) * 4));
  const supplyFit = coffeeWaste * 0.45 + woodWaste * 0.35 + logistics * 0.2;
  const feasibility = Math.round((phFit * 0.18) + (climateFit * 0.22) + (supplyFit * 0.40) + (cropFit.organic * 0.20));
  return Math.max(1, Math.min(100, feasibility));
}

function ratioFormula({ crop, coffeeWaste, woodWaste, ph }) {
  const cropFit = cropProfiles[crop] || cropProfiles['과수'];
  let coffee = Math.round((coffeeWaste * 0.45) + (cropFit.moisture * 0.25) + ((7 - Math.abs(ph - 6.3)) * 10));
  let wood = Math.round((woodWaste * 0.55) + (cropFit.organic * 0.25));
  const total = coffee + wood;
  coffee = Math.round((coffee / total) * 100);
  wood = 100 - coffee;
  return { coffee, wood, nitrogen: cropFit.nitrogen, organic: cropFit.organic, growth: cropFit.growth };
}

function statusTone(value) {
  if (value >= 80) return 'bg-green-100 text-green-700';
  if (value >= 60) return 'bg-emerald-100 text-emerald-700';
  if (value >= 40) return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
}

function MetricCard({ title, value, icon: Icon, hint }) {
  return (
    <Card className="rounded-2xl shadow-sm border-0 bg-white/90 backdrop-blur">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
            <p className="mt-2 text-xs text-slate-500">{hint}</p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-3">
            <Icon className="h-5 w-5 text-slate-700" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RegionalFertilizerSolutionPrototype() {
  const [region, setRegion] = useState('yeongcheon');
  const [crop, setCrop] = useState(regionalDefaults.yeongcheon.crop);
  const [soil, setSoil] = useState(regionalDefaults.yeongcheon.soil);
  const [ph, setPh] = useState([regionalDefaults.yeongcheon.ph]);
  const [rainfall, setRainfall] = useState([regionalDefaults.yeongcheon.rainfall]);
  const [temperature, setTemperature] = useState([regionalDefaults.yeongcheon.temperature]);
  const [coffeeWaste, setCoffeeWaste] = useState([regionalDefaults.yeongcheon.coffeeWaste]);
  const [woodWaste, setWoodWaste] = useState([regionalDefaults.yeongcheon.woodWaste]);
  const [logistics, setLogistics] = useState([regionalDefaults.yeongcheon.logistics]);
  const [farmerName, setFarmerName] = useState('영천 스마트 과수 농가');

  const applyRegion = (key) => {
    const data = regionalDefaults[key];
    setRegion(key);
    setCrop(data.crop);
    setSoil(data.soil);
    setPh([data.ph]);
    setRainfall([data.rainfall]);
    setTemperature([data.temperature]);
    setCoffeeWaste([data.coffeeWaste]);
    setWoodWaste([data.woodWaste]);
    setLogistics([data.logistics]);
    setFarmerName(data.target);
  };

  const analysis = useMemo(() => {
    const input = {
      coffeeWaste: coffeeWaste[0],
      woodWaste: woodWaste[0],
      logistics: logistics[0],
      ph: ph[0],
      rainfall: rainfall[0],
      temperature: temperature[0],
      crop,
    };

    const feasibility = scoreFormula(input);
    const ratio = ratioFormula(input);
    const estimatedCostReduction = Math.round((coffeeWaste[0] * 0.18 + woodWaste[0] * 0.16 + logistics[0] * 0.12) / 10);
    const sustainability = Math.round((coffeeWaste[0] * 0.52 + woodWaste[0] * 0.38 + ratio.organic * 0.1));
    const productionPriority = feasibility >= 75 ? '즉시 시범생산 권장' : feasibility >= 55 ? '조건부 시범생산' : '원료망 보강 필요';

    let recommendation = '커피박과 폐목재의 혼합비를 기반으로 유기물 함량을 높인 지역 맞춤형 비료를 제안합니다.';
    if (crop === '과수') recommendation = '과수 농가에 적합하도록 토양 유기물 개선과 착과기 생육 안정에 초점을 둔 배합을 제안합니다.';
    if (crop === '채소') recommendation = '채소류의 초기 생육과 엽면 발달을 고려해 질소 기여도가 높은 배합을 우선 제안합니다.';
    if (crop === '밭작물') recommendation = '밭작물의 뿌리 활착과 수량 안정화를 위해 토양 보완형 배합을 권장합니다.';
    if (crop === '도시원예') recommendation = '도시원예용으로는 냄새 저감과 소포장 유통에 유리한 배합 설계를 추천합니다.';

    return {
      feasibility,
      ratio,
      estimatedCostReduction,
      sustainability,
      productionPriority,
      recommendation,
    };
  }, [coffeeWaste, woodWaste, logistics, ph, rainfall, temperature, crop]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-lime-50 p-6 text-slate-900">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]"
        >
          <Card className="rounded-[28px] border-0 bg-gradient-to-r from-emerald-700 to-green-600 text-white shadow-xl">
            <CardContent className="p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-white/15 p-3"><Leaf className="h-6 w-6" /></div>
                <Badge className="bg-white/15 text-white hover:bg-white/15">지역 맞춤 비료 생산 솔루션</Badge>
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight">Regional Fertilizer OS</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-emerald-50">
                폐목재·커피박 기반 친환경 비료 사업계획을 소프트웨어 형태로 구현한 프로토타입입니다.
                지역별 작물, 토양, 원료 수급성, 물류 여건을 반영해 맞춤 비료 배합과 생산 우선순위를 제안합니다.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {Object.entries(regionalDefaults).map(([key, value]) => (
                  <Button
                    key={key}
                    variant="secondary"
                    className={`rounded-2xl border-0 ${region === key ? 'bg-white text-emerald-800' : 'bg-white/15 text-white hover:bg-white/20'}`}
                    onClick={() => applyRegion(key)}
                  >
                    <MapPinned className="mr-2 h-4 w-4" />
                    {value.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[28px] border-0 bg-white/90 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl">활용 시나리오</CardTitle>
              <CardDescription>사업계획서의 핵심 요소를 소프트웨어 화면으로 재구성</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                <Factory className="mt-0.5 h-4 w-4 text-slate-700" />
                <p>지역 원료 수급 가능성과 생산 우선순위를 동시에 판단</p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                <Sprout className="mt-0.5 h-4 w-4 text-slate-700" />
                <p>작물 유형별 권장 배합비와 기능성 포인트 제시</p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
                <Recycle className="mt-0.5 h-4 w-4 text-slate-700" />
                <p>ESG·탄소저감·자원순환 지표를 사업설명에 바로 활용 가능</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="생산 적합도" value={`${analysis.feasibility}점`} icon={TrendingUp} hint="지역 여건과 작물 적합성을 반영한 종합 점수" />
          <MetricCard title="예상 원가 절감" value={`${analysis.estimatedCostReduction}%`} icon={Factory} hint="폐자원 활용 기준 단순 시뮬레이션" />
          <MetricCard title="자원순환 지수" value={`${analysis.sustainability}점`} icon={Recycle} hint="원료 활용성과 ESG 설명용 지표" />
          <MetricCard title="권장 상태" value={analysis.productionPriority} icon={Leaf} hint="시범생산 우선 여부" />
        </div>

        <Tabs defaultValue="planner" className="mt-6">
          <TabsList className="grid w-full grid-cols-3 rounded-2xl bg-white p-1 shadow-sm">
            <TabsTrigger value="planner" className="rounded-xl">생산 기획</TabsTrigger>
            <TabsTrigger value="formula" className="rounded-xl">배합 추천</TabsTrigger>
            <TabsTrigger value="dashboard" className="rounded-xl">사업 대시보드</TabsTrigger>
          </TabsList>

          <TabsContent value="planner" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
              <Card className="rounded-[28px] border-0 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle>지역 맞춤 생산 입력</CardTitle>
                  <CardDescription>작물·토양·원료 수급 정보를 입력하면 맞춤형 비료 생산안을 제시합니다.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>지역명</Label>
                    <Select value={region} onValueChange={applyRegion}>
                      <SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(regionalDefaults).map(([key, value]) => (
                          <SelectItem key={key} value={key}>{value.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>주요 고객/농가</Label>
                    <Input className="rounded-2xl" value={farmerName} onChange={(e) => setFarmerName(e.target.value)} />
                  </div>

                  <div className="space-y-2">
                    <Label>작물 유형</Label>
                    <Select value={crop} onValueChange={setCrop}>
                      <SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.keys(cropProfiles).map((item) => (
                          <SelectItem key={item} value={item}>{item}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>토양 유형</Label>
                    <Select value={soil} onValueChange={setSoil}>
                      <SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['양토', '사양토', '식양토', '혼합'].map((item) => (
                          <SelectItem key={item} value={item}>{item}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3 md:col-span-2">
                    <div className="flex items-center justify-between text-sm"><Label>토양 pH</Label><span>{ph[0].toFixed(1)}</span></div>
                    <Slider value={ph} min={4.5} max={8.5} step={0.1} onValueChange={setPh} />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm"><Label>강수 적합도</Label><span>{rainfall[0]}점</span></div>
                    <Slider value={rainfall} min={20} max={100} step={1} onValueChange={setRainfall} />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm"><Label>평균 기온 적합도</Label><span>{temperature[0]}°C</span></div>
                    <Slider value={temperature} min={5} max={30} step={1} onValueChange={setTemperature} />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm"><Label>커피박 수급성</Label><span>{coffeeWaste[0]}점</span></div>
                    <Slider value={coffeeWaste} min={0} max={100} step={1} onValueChange={setCoffeeWaste} />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm"><Label>폐목재 수급성</Label><span>{woodWaste[0]}점</span></div>
                    <Slider value={woodWaste} min={0} max={100} step={1} onValueChange={setWoodWaste} />
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <div className="flex items-center justify-between text-sm"><Label>물류 접근성</Label><span>{logistics[0]}점</span></div>
                    <Slider value={logistics} min={0} max={100} step={1} onValueChange={setLogistics} />
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[28px] border-0 bg-slate-950 text-white shadow-sm">
                <CardHeader>
                  <CardTitle>AI 생산 제안 결과</CardTitle>
                  <CardDescription className="text-slate-300">사업계획서 발표용으로 활용 가능한 자동 요약</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-3xl bg-white/5 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-300">생산 우선순위</p>
                      <Badge className={`${statusTone(analysis.feasibility)} border-0`}>{analysis.productionPriority}</Badge>
                    </div>
                    <p className="mt-3 text-2xl font-semibold">{regionalDefaults[region].label} · {crop} 맞춤 제안</p>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{analysis.recommendation}</p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-3xl bg-white/5 p-5">
                      <p className="text-sm text-slate-300">권장 배합</p>
                      <p className="mt-2 text-xl font-semibold">커피박 {analysis.ratio.coffee}% / 폐목재 {analysis.ratio.wood}%</p>
                      <p className="mt-2 text-sm text-slate-400">유기물 중심 설계 + 지역 수급 여건 반영</p>
                    </div>
                    <div className="rounded-3xl bg-white/5 p-5">
                      <p className="text-sm text-slate-300">기능성 포인트</p>
                      <p className="mt-2 text-xl font-semibold">{analysis.ratio.growth}</p>
                      <p className="mt-2 text-sm text-slate-400">작물군별 생육 목표를 반영한 배합 방향</p>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-3xl bg-white/5 p-5">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm"><span>생산 적합도</span><span>{analysis.feasibility}점</span></div>
                      <Progress value={analysis.feasibility} />
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm"><span>예상 자원순환 지수</span><span>{analysis.sustainability}점</span></div>
                      <Progress value={analysis.sustainability} />
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm"><span>예상 원가 절감</span><span>{analysis.estimatedCostReduction}%</span></div>
                      <Progress value={analysis.estimatedCostReduction * 3} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="formula" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <Card className="rounded-[28px] border-0 bg-white shadow-sm lg:col-span-2">
                <CardHeader>
                  <CardTitle>추천 배합 레시피</CardTitle>
                  <CardDescription>지역성과 작물 특성을 반영한 제안 예시</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-3xl bg-amber-50 p-5">
                    <p className="text-sm text-slate-500">커피박 비중</p>
                    <p className="mt-3 text-4xl font-semibold text-slate-900">{analysis.ratio.coffee}%</p>
                    <p className="mt-2 text-sm text-slate-600">질소 기여와 수분 유지 보완</p>
                  </div>
                  <div className="rounded-3xl bg-emerald-50 p-5">
                    <p className="text-sm text-slate-500">폐목재 비중</p>
                    <p className="mt-3 text-4xl font-semibold text-slate-900">{analysis.ratio.wood}%</p>
                    <p className="mt-2 text-sm text-slate-600">유기물 공급과 토양 구조 개선</p>
                  </div>
                  <div className="rounded-3xl bg-sky-50 p-5">
                    <p className="text-sm text-slate-500">권장 질소 기여</p>
                    <p className="mt-3 text-4xl font-semibold text-slate-900">{analysis.ratio.nitrogen}</p>
                    <p className="mt-2 text-sm text-slate-600">작물 특성 반영 기준값</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[28px] border-0 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle>주의 포인트</CardTitle>
                  <CardDescription>실증 단계에서 확인할 항목</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600">
                  <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                    <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-600" />
                    <p>지역별 원료 수급 편차에 따라 배합비를 탄력적으로 조정해야 합니다.</p>
                  </div>
                  <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                    <FlaskConical className="mt-0.5 h-4 w-4 text-emerald-700" />
                    <p>농가 실증을 통해 생육 효과, 냄새 저감, 품질 안정성 데이터를 확보해야 합니다.</p>
                  </div>
                  <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                    <MapPinned className="mt-0.5 h-4 w-4 text-sky-700" />
                    <p>지자체 및 농가 공급망과 연계하면 공공 납품형 비즈니스로 확장할 수 있습니다.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="dashboard" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <Card className="rounded-[28px] border-0 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle>사업 운영 대시보드</CardTitle>
                  <CardDescription>발표용 화면 예시: 계획서의 KPI를 소프트웨어 지표로 전환</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  {[
                    ['원료 수급 협약', '2건 목표', '카페·목재업체 협약 관리'],
                    ['농가 실증 테스트', '2건 목표', '지역 농가 시범 적용 데이터'],
                    ['시제품 제작', '1건 목표', '배합 시제품 및 제출 현황'],
                    ['매출 발생', '1천만 원 목표', '초기 판매 및 납품 추적'],
                  ].map(([title, value, desc]) => (
                    <div key={title} className="rounded-3xl bg-slate-50 p-5">
                      <p className="text-sm text-slate-500">{title}</p>
                      <p className="mt-2 text-2xl font-semibold">{value}</p>
                      <p className="mt-2 text-sm text-slate-600">{desc}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="rounded-[28px] border-0 bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-sm">
                <CardHeader>
                  <CardTitle>소프트웨어 확장 방향</CardTitle>
                  <CardDescription className="text-slate-300">향후 SaaS 또는 내부 운영시스템으로 확장 가능한 구조</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm leading-6 text-slate-200">
                  <div className="rounded-2xl bg-white/5 p-4">
                    1. 지역별 폐자원 공급처 DB 구축
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    2. 작물·토양 기반 추천 배합 알고리즘 고도화
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    3. 농가 실증 결과 기반 성능 피드백 누적
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    4. 공공 납품·생산 일정·원가 관리 모듈 연동
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
