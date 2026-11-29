const headerMenuConfig = [];

const asideMenuConfig = [
  {
    name: '通用计算工具',
    path: '/common',
    icon: 'chart-bar'
  },
  {
    name: '金融类计算工具',
    path: '/',
    icon: 'chart-pie',
    children: [
      {
        name: '货币、固收类',
        path: '/finance/monetary'
      },
      {
        name: '债券类',
        path: '/finance/bond'
      },
      {
        name: '股票类',
        path: '/finance/stock'
      },
      {
        name: '期货类',
        path: '/finance/future'
      },
      {
        name: '成本及收益率',
        path: '/finance/return'
      }
    ]
  },
  {
    name: '复盘工具',
    path: '/review',
    icon: 'edit',
    children: [
      {
        name: '交易日记',
        path: '/trading-journal'
      },
      {
        name: '月度复盘',
        path: '/monthly-review'
      }
    ]
  },
  {
    name: '程序员',
    path: '/',
    icon: 'account',
    children: [
      {
        name: '编解码类',
        path: '/code/encoding'
      },
      { name: '税后工资计算器', path: '/code/salary' }
    ]
  },
  {
    name: '房地产工具',
    path: '/real-estate',
    icon: 'chart-bar',
    children: [
      { name: '税费计算器', path: '/real-estate/tax' },
      { name: '贷款计算器', path: '/real-estate/loan' },
      { name: '投资计算器', path: '/real-estate/investment' },
    ]
  },
];

export { headerMenuConfig, asideMenuConfig };
