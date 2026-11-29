import { IRouterConfig, lazy } from 'ice';
import BasicLayout from '@/layouts/BasicLayout';

const SalaryTools = lazy(() => import('@/pages/SalaryTools'));
const Home = lazy(() => import('@/pages/Home'));
const CommonTools = lazy(() => import('@/pages/CommonTools'));
const MonetaryTools = lazy(() => import('@/pages/MonetaryTools'));
const BondTools = lazy(() => import('@/pages/BondTools'));
const StockTools = lazy(() => import('@/pages/StockTools'));
const FutureTools = lazy(() => import('@/pages/FutureTools'));
const ReturnTools = lazy(() => import('@/pages/ReturnTools'));
const EncodingTools = lazy(() => import('@/pages/EncodingTools'));
const TradingJournal = lazy(() => import('@/pages/TradingJournal'));
const MonthlyReview = lazy(() => import('@/pages/MonthlyReview'));
const RealEstateTools = lazy(() => import('@/pages/RealEstateTools'));
const RealEstateLoanTools = lazy(() => import('@/pages/RealEstateLoanTools'));
const RealEstateInvestmentTools = lazy(() => import('@/pages/RealEstateInvestmentTools'));

const routerConfig: IRouterConfig[] = [
  {
    path: '/',
    component: BasicLayout,
    children: [
      { path: '/code/salary', component: SalaryTools },
      {
        path: "/",
        exact: true,
        component: Home,
      },
      {
        path: '/monthly-review',
        component: MonthlyReview,
      },
      {
        path: '/trading-journal',
        component: TradingJournal,
      },
      { path: '/real-estate/tax', component: RealEstateTools },
      { path: '/real-estate/loan', component: RealEstateLoanTools },
      { path: '/real-estate/investment', component: RealEstateInvestmentTools },
      {
        path: '/common',
        component: CommonTools,
      },
      {
        path: '/finance/monetary',
        component: MonetaryTools,
      },
      {
        path: '/finance/bond',
        component: BondTools,
      },
      {
        path: '/finance/stock',
        component: StockTools,
      },
      {
        path: '/finance/future',
        component: FutureTools,
      },
      {
        path: '/finance/return',
        component: ReturnTools,
      },
      {
        path: '/code/encoding',
        component: EncodingTools,
      }
    ],
  }
];
export default routerConfig;
