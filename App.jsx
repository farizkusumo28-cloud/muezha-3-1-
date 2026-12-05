import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Plus,
  Eye,
  EyeOff,
  Bell,
  Download,
  Sun,
  Moon,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Layers,
  Landmark,
  Smartphone,
  Banknote,
  HandCoins,
  ClipboardList,
  Settings,
  Home,
  History,
  Trash2,
  Edit3,
  X,
  Sliders,
  Sparkles,
  RefreshCw,
  FileSpreadsheet,
  Image as ImageIcon,
  Receipt,
  Percent,
  Search,
  Scale,
  Upload,
  KeyRound,
  Building2
} from 'lucide-react';

const STORAGE_KEY = 'emeraldvault_v1_state';

const CHANNEL_TYPES = [
  { id: 'mbanking', label: 'M-Banking', icon: Landmark },
  { id: 'digital', label: 'Digital Banking', icon: Building2 },
  { id: 'deposito', label: 'Deposito', icon: Percent },
  { id: 'ewallet', label: 'E-Wallet', icon: Smartphone },
  { id: 'cash', label: 'Cash / Tunai', icon: Banknote }
];

const PASTEL_COLORS = [
  { id: 'emerald', name: 'Emerald Mint', bg: 'bg-emerald-50 border-emerald-200/80', darkBg: 'bg-emerald-950/35 border-emerald-800/50', badge: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300' },
  { id: 'teal', name: 'Teal Lagoon', bg: 'bg-teal-50 border-teal-200/80', darkBg: 'bg-teal-950/35 border-teal-800/50', badge: 'bg-teal-500', text: 'text-teal-700 dark:text-teal-300' },
  { id: 'sky', name: 'Glacier Sky', bg: 'bg-sky-50 border-sky-200/80', darkBg: 'bg-sky-950/35 border-sky-800/50', badge: 'bg-sky-500', text: 'text-sky-700 dark:text-sky-300' },
  { id: 'amber', name: 'Warm Sand', bg: 'bg-amber-50 border-amber-200/80', darkBg: 'bg-amber-950/35 border-amber-800/50', badge: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300' },
  { id: 'rose', name: 'Soft Coral', bg: 'bg-rose-50 border-rose-200/80', darkBg: 'bg-rose-950/35 border-rose-800/50', badge: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
  { id: 'slate', name: 'Titanium Slate', bg: 'bg-slate-100 border-slate-200/90', darkBg: 'bg-slate-800/50 border-slate-700/60', badge: 'bg-slate-500', text: 'text-slate-700 dark:text-slate-300' }
];

const INITIAL_EMPTY_STATE = {
  onboarded: false,
  darkMode: false,
  privacyMode: false,
  profile: {
    name: '',
    baseSalary: 0,
    paydayDate: 25,
    pinEnabled: false,
    pinCode: '',
    recoveryCode: ''
  },
  accounts: [],
  buckets: [],
  transactions: [],
  receivables: [],
  bills: [],
  rabFolders: [],
  contacts: [],
  salaryRules: [],
  variableRules: [],
  sweepRules: {
    enabled: false,
    destinationType: 'unallocated',
    destinationBucketId: '',
    lastSweepCycle: ''
  },
  allocatedCycles: [],
  automationLogs: []
};

const generateId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

const generateRecoveryCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const formatIDR = (num, masked = false) => {
  if (masked) return 'Rp ••••••';
  const safeNum = Number.isFinite(Number(num)) ? Math.round(Number(num)) : 0;
  const sign = safeNum < 0 ? '-' : '';
  return `${sign}Rp ${Math.abs(safeNum).toLocaleString('id-ID')}`;
};

const formatInputNumber = (val) => {
  const digits = String(val ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
};

const parseFormattedNumber = (val) => {
  const digits = String(val ?? '').replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
};

const getLocalDateInputValue = (dateObj = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
};

const getLocalDateOnly = (dateObj = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`;
};

const normalizeStartOfDay = (dateInput) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }
  d.setHours(0, 0, 0, 0);
  return d;
};

const formatDateTimeWIB = (isoStr) => {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '-';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} WIB`;
};

const formatShortDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

const getCurrentCycleKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const pad = (n) => String(n).padStart(2, '0');
  return `${year}-${pad(month)}`;
};

const getDaysUntilNextPayday = (paydayDate = 25) => {
  const today = normalizeStartOfDay(new Date());
  const safeDay = Math.min(31, Math.max(1, Number(paydayDate) || 25));
  const year = today.getFullYear();
  const month = today.getMonth();

  const lastDayCurrentMonth = new Date(year, month + 1, 0).getDate();
  let target = new Date(year, month, Math.min(safeDay, lastDayCurrentMonth));
  target.setHours(0, 0, 0, 0);

  if (target <= today) {
    const lastDayNextMonth = new Date(year, month + 2, 0).getDate();
    target = new Date(year, month + 1, Math.min(safeDay, lastDayNextMonth));
    target.setHours(0, 0, 0, 0);
  }

  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
};

const calculateNetDepositoInterest = (principal, ratePa, tenorDays) => {
  const p = Number(principal) || 0;
  const r = Number(ratePa) || 0;
  const t = Number(tenorDays) || 0;
  return Math.round(p * (r / 100) * (t / 365) * 0.8);
};

const calculateLoanMetrics = (loan) => {
  const principal = Number(loan.principal) || 0;
  const ratePercent = Number(loan.monthlyInterestRate) || 0;
  const start = normalizeStartOfDay(loan.startDate);
  const due = normalizeStartOfDay(loan.dueDate);
  const today = normalizeStartOfDay(new Date());

  const elapsedDays = Math.max(0, Math.round((today - start) / (1000 * 60 * 60 * 24)));
  const monthsFactor = Math.max(1, Math.ceil(Math.max(1, elapsedDays) / 30));
  const totalInterest = ratePercent > 0 ? Math.round(principal * (ratePercent / 100) * monthsFactor) : 0;

  let totalPenalty = 0;
  const overdueDays = Math.max(0, Math.round((today - due) / (1000 * 60 * 60 * 24)));
  if (overdueDays > 0 && loan.penaltyType && loan.penaltyType !== 'none') {
    const penaltyAmount = Number(loan.penaltyAmount) || 0;
    if (loan.penaltyType === 'daily') {
      totalPenalty = penaltyAmount * overdueDays;
    } else if (loan.penaltyType === 'weekly') {
      totalPenalty = penaltyAmount * Math.ceil(overdueDays / 7);
    }
  }

  const paidPenalty = Number(loan.paidPenalty) || 0;
  const paidInterest = Number(loan.paidInterest) || 0;
  const paidPrincipal = Number(loan.paidPrincipal) || 0;

  const remainingPenalty = Math.max(0, totalPenalty - paidPenalty);
  const remainingInterest = Math.max(0, totalInterest - paidInterest);
  const remainingPrincipal = Math.max(0, principal - paidPrincipal);
  const totalDue = remainingPenalty + remainingInterest + remainingPrincipal;

  return {
    elapsedDays,
    overdueDays,
    totalInterest,
    totalPenalty,
    remainingPenalty,
    remainingInterest,
    remainingPrincipal,
    totalDue,
    totalOriginal: principal + totalInterest + totalPenalty,
    totalPaid: paidPenalty + paidInterest + paidPrincipal
  };
};

const downloadTransactionReceiptPNG = (tx, accountName, bucketName, toAccountName) => {
  const canvas = document.createElement('canvas');
  const width = 760;
  const height = 1040;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createLinearGradient(0, 0, width, 250);
  grad.addColorStop(0, '#047857');
  grad.addColorStop(1, '#065F46');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 230);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('EmeraldVault', 48, 72);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('BUKTI TRANSAKSI DIGITAL • RESI ELEKTRONIK', 48, 106);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(36, 150, width - 72, height - 200, 28);
  ctx.fill();

  ctx.fillStyle = '#ECFDF5';
  ctx.beginPath();
  ctx.roundRect(255, 185, 250, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#059669';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✓ TRANSAKSI BERHASIL', width / 2, 212);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
  ctx.fillText(formatIDR(tx.amount), width / 2, 288);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(formatDateTimeWIB(tx.timestamp), width / 2, 324);

  ctx.strokeStyle = '#E2E8F0';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 360);
  ctx.lineTo(width - 72, 360);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'left';
  const typeLabelMap = {
    expense: 'Pengeluaran / Pembayaran',
    income: 'Pemasukan Dana',
    transfer_internal: 'Pindah Dana Rekening Sendiri',
    transfer_external: 'Transfer ke Penerima',
    loan_disburse: 'Pencairan Pinjaman / Piutang',
    loan_repay: 'Penerimaan Cicilan / Pelunasan',
    reconcile: 'Penyesuaian Rekonsiliasi Saldo'
  };

  const rows = [
    ['No. Referensi', tx.id.toUpperCase()],
    ['Jenis Transaksi', typeLabelMap[tx.type] || tx.type],
    ['Akun Sumber / Utama', accountName || '-'],
    ...(tx.type === 'transfer_internal' ? [['Akun Tujuan', toAccountName || '-']] : []),
    ...(tx.type === 'transfer_external'
      ? [
          ['Penerima', tx.recipientName || '-'],
          ['Kanal Tujuan', `${(tx.recipientChannel || '').toUpperCase()} ${tx.recipientPlatform ? `(${tx.recipientPlatform})` : ''}`]
        ]
      : []),
    ['Pos Kantong Anggaran', bucketName || 'Saldo Bebas (Unallocated)'],
    ...(tx.adminFee > 0 ? [['Biaya Admin', formatIDR(tx.adminFee)]] : []),
    ['Catatan', tx.note || '-']
  ];

  let yPos = 415;
  rows.forEach(([label, value]) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 19px system-ui, -apple-system, sans-serif';
    ctx.fillText(label, 72, yPos);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 19px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    const truncated = String(value).length > 32 ? `${String(value).slice(0, 30)}...` : String(value);
    ctx.fillText(truncated, width - 72, yPos);
    ctx.textAlign = 'left';
    yPos += 56;
  });

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(64, height - 155, width - 128, 72, 16);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Resi sah dihasilkan otomatis oleh sistem EmeraldVault.', width / 2, height - 114);

  const link = document.createElement('a');
  link.download = `Struk_EmeraldVault_${tx.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

const downloadMonthlyRecapPNG = (stats, profileName, monthLabel) => {
  const canvas = document.createElement('canvas');
  const width = 900;
  const height = 1120;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createLinearGradient(0, 0, width, 240);
  grad.addColorStop(0, '#059669');
  grad.addColorStop(1, '#0F172A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 240);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px system-ui, -apple-system, sans-serif';
  ctx.fillText('EmeraldVault • Rekap Keuangan Bulanan', 50, 78);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Pemilik: ${profileName || 'Pengguna'}  |  Periode: ${monthLabel}`, 50, 118);

  const cards = [
    { label: 'TOTAL KEKAYAAN BERSIH', val: formatIDR(stats.totalAssets), color: '#10B981' },
    { label: 'TOTAL PEMASUKAN BULAN INI', val: formatIDR(stats.monthlyIncome), color: '#38BDF8' },
    { label: 'TOTAL PENGELUARAN BULAN INI', val: formatIDR(stats.monthlyExpense), color: '#F43F5E' },
    { label: 'PIUTANG & TALANGAN AKTIF', val: formatIDR(stats.totalReceivables), color: '#F59E0B' }
  ];

  cards.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 50 + col * 410;
    const y = 180 + row * 165;

    ctx.fillStyle = '#151F32';
    ctx.beginPath();
    ctx.roundRect(x, y, 390, 140, 22);
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(c.label, x + 28, y + 46);

    ctx.fillStyle = c.color;
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(c.val, x + 28, y + 98);
  });

  ctx.fillStyle = '#151F32';
  ctx.beginPath();
  ctx.roundRect(50, 535, 800, 480, 24);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Distribusi Saldo Kantong & Dana Bebas', 82, 588);

  let rowY = 640;
  const items = [
    { name: 'Saldo Bebas (Unallocated Pool)', amount: stats.unallocatedBalance },
    ...stats.buckets.slice(0, 7).map((b) => ({
      name: `${b.name} (${b.mode === 'sinking' ? 'Sinking Fund' : 'Bulanan'})`,
      amount: b.balance
    }))
  ];

  items.forEach((it) => {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 19px system-ui, -apple-system, sans-serif';
    ctx.fillText(it.name, 82, rowY);

    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 19px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(formatIDR(it.amount), 818, rowY);
    ctx.textAlign = 'left';
    rowY += 46;
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Dicetak pada ${formatDateTimeWIB(new Date().toISOString())} • EmeraldVault Zero-Bug Engine`, width / 2, 1068);

  const link = document.createElement('a');
  link.download = `Rekap_Bulanan_EmeraldVault_${monthLabel.replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_EMPTY_STATE, ...parsed };
      }
    } catch (e) {
      console.error('Failed loading state:', e);
    }
    return INITIAL_EMPTY_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed saving state:', e);
    }
  }, [state]);

  const [isUnlocked, setIsUnlocked] = useState(() => !state.profile.pinEnabled);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState('');
  const [showRecoveryInput, setShowRecoveryInput] = useState(false);
  const [recoveryAttempt, setRecoveryAttempt] = useState('');

  const [activeTab, setActiveTab] = useState('home');
  const [selectedAssetDetail, setSelectedAssetDetail] = useState(null);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txDefaultType, setTxDefaultType] = useState('expense');
  const [txPrefillContact, setTxPrefillContact] = useState(null);
  const [paydayModalOpen, setPaydayModalOpen] = useState(false);
  const [receiptTx, setReceiptTx] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [reconcileModalOpen, setReconcileModalOpen] = useState(false);
  const [assetCreatorModal, setAssetCreatorModal] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3200);
  };

  const accounting = useMemo(() => {
    const totalAssets = state.accounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0);
    const totalAllocated = state.buckets.reduce((sum, b) => sum + (Number(b.balance) || 0), 0);
    const unallocatedBalance = totalAssets - totalAllocated;

    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    let monthlyIncome = 0;
    let monthlyExpense = 0;
    state.transactions.forEach((tx) => {
      const d = new Date(tx.timestamp);
      if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
        if (tx.type === 'income') monthlyIncome += Number(tx.amount) || 0;
        if (tx.type === 'expense') monthlyExpense += Number(tx.amount) || 0;
        if ((tx.type === 'transfer_internal' || tx.type === 'transfer_external') && tx.adminFee > 0) {
          monthlyExpense += Number(tx.adminFee) || 0;
        }
        if (tx.type === 'transfer_external') monthlyExpense += Number(tx.amount) || 0;
      }
    });

    const daysLeft = getDaysUntilNextPayday(state.profile.paydayDate);
    const monthlyBucketsPool = state.buckets
      .filter((b) => b.mode === 'monthly')
      .reduce((sum, b) => sum + Math.max(0, Number(b.balance) || 0), 0);

    const spendablePool = Math.max(0, monthlyBucketsPool + Math.max(0, unallocatedBalance));
    const dailySafeToSpend = Math.floor(spendablePool / Math.max(1, daysLeft));

    const todayStr = getLocalDateOnly(now);
    const spentToday = state.transactions
      .filter((tx) => {
        if (tx.isTalangan) return false;
        const dStr = getLocalDateOnly(new Date(tx.timestamp));
        return dStr === todayStr && (tx.type === 'expense' || tx.type === 'transfer_external');
      })
      .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);

    const activeReceivables = state.receivables.filter((r) => r.status === 'active');
    const totalReceivablesDue = activeReceivables.reduce((sum, r) => {
      if (r.kind === 'talangan') {
        return sum + Math.max(0, (Number(r.principal) || 0) - (Number(r.paidPrincipal) || 0));
      }
      return sum + calculateLoanMetrics(r).totalDue;
    }, 0);

    return {
      totalAssets,
      totalAllocated,
      unallocatedBalance,
      monthlyIncome,
      monthlyExpense,
      daysLeft,
      dailySafeToSpend,
      spentToday,
      remainingDailyLimit: Math.max(0, dailySafeToSpend - spentToday),
      activeReceivables,
      totalReceivablesDue
    };
  }, [state]);

  const transactionsWithRunning = useMemo(() => {
    const sortedAsc = [...state.transactions].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    let netDeltaAll = 0;
    sortedAsc.forEach((tx) => {
      if (tx.type === 'income') netDeltaAll += Number(tx.amount) || 0;
      else if (tx.type === 'expense' || tx.type === 'transfer_external' || tx.type === 'loan_disburse') {
        netDeltaAll -= (Number(tx.amount) || 0) + (Number(tx.adminFee) || 0);
      } else if (tx.type === 'transfer_internal') {
        netDeltaAll -= Number(tx.adminFee) || 0;
      } else if (tx.type === 'loan_repay') {
        netDeltaAll += Number(tx.amount) || 0;
      } else if (tx.type === 'reconcile') {
        netDeltaAll += Number(tx.delta) || 0;
      }
    });

    let cursor = accounting.totalAssets - netDeltaAll;
    const withBal = sortedAsc.map((tx) => {
      if (tx.type === 'income' || tx.type === 'loan_repay') cursor += Number(tx.amount) || 0;
      else if (tx.type === 'expense' || tx.type === 'transfer_external' || tx.type === 'loan_disburse') {
        cursor -= (Number(tx.amount) || 0) + (Number(tx.adminFee) || 0);
      } else if (tx.type === 'transfer_internal') {
        cursor -= Number(tx.adminFee) || 0;
      } else if (tx.type === 'reconcile') {
        cursor += Number(tx.delta) || 0;
      }
      return { ...tx, runningBalance: cursor };
    });

    return withBal.reverse();
  }, [state.transactions, accounting.totalAssets]);

  const urgentAlerts = useMemo(() => {
    const today = normalizeStartOfDay(new Date());
    const alerts = [];

    state.bills.forEach((bill) => {
      if (bill.paidThisCycle) return;
      const due = normalizeStartOfDay(bill.dueDate);
      const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
      if (diff <= 3) {
        alerts.push({
          id: bill.id,
          kind: 'bill',
          title: bill.name,
          amount: bill.amount,
          diff,
          dueDate: bill.dueDate
        });
      }
    });

    accounting.activeReceivables.forEach((rec) => {
      if (!rec.dueDate) return;
      const due = normalizeStartOfDay(rec.dueDate);
      const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
      if (diff <= 3) {
        const dueAmt =
          rec.kind === 'talangan'
            ? (Number(rec.principal) || 0) - (Number(rec.paidPrincipal) || 0)
            : calculateLoanMetrics(rec).totalDue;
        alerts.push({
          id: rec.id,
          kind: 'receivable',
          title: `Piutang: ${rec.borrowerName}`,
          amount: dueAmt,
          diff,
          dueDate: rec.dueDate
        });
      }
    });

    return alerts;
  }, [state.bills, accounting.activeReceivables]);

  const commitTransaction = (payload) => {
    const txId = generateId('TRX');
    const newTx = {
      id: txId,
      timestamp: payload.timestamp || new Date().toISOString(),
      type: payload.type,
      amount: Number(payload.amount) || 0,
      adminFee: Number(payload.adminFee) || 0,
      accountId: payload.accountId || '',
      toAccountId: payload.toAccountId || '',
      bucketId: payload.bucketId || '',
      recipientName: payload.recipientName || '',
      recipientChannel: payload.recipientChannel || '',
      recipientPlatform: payload.recipientPlatform || '',
      note: payload.note || '',
      isTalangan: Boolean(payload.isTalangan),
      splitBreakdown: payload.splitBreakdown || null,
      delta: Number(payload.delta) || 0
    };

    setState((prev) => {
      const totalDeduction = newTx.amount + newTx.adminFee;
      const nextAccounts = prev.accounts.map((acc) => {
        if (newTx.type === 'expense' || newTx.type === 'transfer_external' || newTx.type === 'loan_disburse') {
          if (acc.id === newTx.accountId) return { ...acc, balance: acc.balance - totalDeduction };
        } else if (newTx.type === 'income' || newTx.type === 'loan_repay') {
          if (acc.id === newTx.accountId) return { ...acc, balance: acc.balance + newTx.amount };
        } else if (newTx.type === 'transfer_internal') {
          if (acc.id === newTx.accountId) return { ...acc, balance: acc.balance - totalDeduction };
          if (acc.id === newTx.toAccountId) return { ...acc, balance: acc.balance + newTx.amount };
        }
        return acc;
      });

      const nextBuckets = prev.buckets.map((b) => {
        if (newTx.type === 'expense' || newTx.type === 'transfer_external' || newTx.type === 'loan_disburse') {
          if (b.id === newTx.bucketId) return { ...b, balance: Math.max(0, b.balance - totalDeduction) };
        } else if (newTx.type === 'income') {
          if (newTx.splitBreakdown && newTx.splitBreakdown.length > 0) {
            const match = newTx.splitBreakdown.find((s) => s.bucketId === b.id);
            if (match) return { ...b, balance: b.balance + Number(match.amount) };
          } else if (newTx.bucketId && b.id === newTx.bucketId) {
            return { ...b, balance: b.balance + newTx.amount };
          }
        } else if (newTx.type === 'loan_repay') {
          if (newTx.bucketId && b.id === newTx.bucketId) {
            return { ...b, balance: b.balance + newTx.amount };
          }
        }
        return b;
      });

      const nextReceivables = [...prev.receivables];
      if (newTx.isTalangan && (newTx.type === 'expense' || newTx.type === 'transfer_external')) {
        nextReceivables.unshift({
          id: generateId('REC'),
          kind: 'talangan',
          borrowerName: newTx.recipientName || newTx.note || 'Dana Talangan Teman',
          reason: newTx.note || 'Talangan Pembayaran',
          principal: newTx.amount,
          paidPrincipal: 0,
          paidInterest: 0,
          paidPenalty: 0,
          monthlyInterestRate: 0,
          penaltyType: 'none',
          penaltyAmount: 0,
          sourceAccountId: newTx.accountId,
          sourceBucketId: newTx.bucketId,
          startDate: getLocalDateOnly(new Date(newTx.timestamp)),
          dueDate: getLocalDateOnly(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
          status: 'active',
          history: []
        });
      }

      const nextContacts = [...prev.contacts];
      if (payload.saveContact && newTx.recipientName) {
        const exists = nextContacts.some(
          (c) => c.name.toLowerCase() === newTx.recipientName.toLowerCase() && c.channel === newTx.recipientChannel
        );
        if (!exists) {
          nextContacts.unshift({
            id: generateId('CNT'),
            name: newTx.recipientName,
            channel: newTx.recipientChannel,
            platform: newTx.recipientPlatform || ''
          });
        }
      }

      return {
        ...prev,
        accounts: nextAccounts,
        buckets: nextBuckets,
        transactions: [newTx, ...prev.transactions],
        receivables: nextReceivables,
        contacts: nextContacts
      };
    });

    setReceiptTx(newTx);
    return newTx;
  };

  const deleteTransaction = (txId) => {
    const target = state.transactions.find((t) => t.id === txId);
    if (!target) return;

    setState((prev) => {
      const totalAmt = (Number(target.amount) || 0) + (Number(target.adminFee) || 0);
      const nextAccounts = prev.accounts.map((acc) => {
        if (target.type === 'expense' || target.type === 'transfer_external' || target.type === 'loan_disburse') {
          if (acc.id === target.accountId) return { ...acc, balance: acc.balance + totalAmt };
        } else if (target.type === 'income' || target.type === 'loan_repay') {
          if (acc.id === target.accountId) return { ...acc, balance: acc.balance - Number(target.amount) };
        } else if (target.type === 'transfer_internal') {
          if (acc.id === target.accountId) return { ...acc, balance: acc.balance + totalAmt };
          if (acc.id === target.toAccountId) return { ...acc, balance: acc.balance - Number(target.amount) };
        }
        return acc;
      });

      const nextBuckets = prev.buckets.map((b) => {
        if (target.type === 'expense' || target.type === 'transfer_external' || target.type === 'loan_disburse') {
          if (b.id === target.bucketId) return { ...b, balance: b.balance + totalAmt };
        } else if (target.type === 'income') {
          if (target.splitBreakdown && target.splitBreakdown.length > 0) {
            const match = target.splitBreakdown.find((s) => s.bucketId === b.id);
            if (match) return { ...b, balance: Math.max(0, b.balance - Number(match.amount)) };
          } else if (target.bucketId && b.id === target.bucketId) {
            return { ...b, balance: Math.max(0, b.balance - Number(target.amount)) };
          }
        } else if (target.type === 'loan_repay' && target.bucketId === b.id) {
          return { ...b, balance: Math.max(0, b.balance - Number(target.amount)) };
        }
        return b;
      });

      return {
        ...prev,
        accounts: nextAccounts,
        buckets: nextBuckets,
        transactions: prev.transactions.filter((t) => t.id !== txId)
      };
    });

    showToast('Mutasi dihapus & saldo otomatis dikalkulasi ulang');
  };

  const exportTransactionsCSV = () => {
    const headers = ['ID', 'Waktu', 'Tipe', 'Nominal', 'Biaya Admin', 'Akun', 'Kantong', 'Penerima/Catatan', 'Saldo Berjalan'];
    const rows = transactionsWithRunning.map((tx) => {
      const acc = state.accounts.find((a) => a.id === tx.accountId)?.name || '-';
      const bkt = state.buckets.find((b) => b.id === tx.bucketId)?.name || 'Saldo Bebas';
      const desc = tx.recipientName ? `${tx.recipientName} - ${tx.note}` : tx.note;
      return [
        tx.id,
        formatDateTimeWIB(tx.timestamp),
        tx.type,
        tx.amount,
        tx.adminFee || 0,
        `"${acc}"`,
        `"${bkt}"`,
        `"${(desc || '').replace(/"/g, '""')}"`,
        tx.runningBalance
      ].join(',');
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `Mutasi_EmeraldVault_${getLocalDateOnly()}.csv`;
    link.click();
    showToast('File Excel CSV mutasi berhasil diunduh');
  };

  if (state.onboarded && state.profile.pinEnabled && !isUnlocked) {
    const handlePinDigit = (digit) => {
      if (pinAttempt.length >= 6) return;
      const next = pinAttempt + digit;
      setPinAttempt(next);
      setPinError('');
      if (next.length === 6) {
        if (next === state.profile.pinCode) {
          setIsUnlocked(true);
          setPinAttempt('');
        } else {
          setPinError('PIN salah. Silakan coba lagi.');
          setTimeout(() => setPinAttempt(''), 350);
        }
      }
    };

    const handleVerifyRecovery = (e) => {
      e.preventDefault();
      if (recoveryAttempt.trim().toUpperCase() === state.profile.recoveryCode.toUpperCase()) {
        setState((prev) => ({
          ...prev,
          profile: { ...prev.profile, pinEnabled: false, pinCode: '', recoveryCode: '' }
        }));
        setIsUnlocked(true);
        showToast('PIN berhasil direset menggunakan Recovery Code');
      } else {
        setPinError('Recovery Code tidak cocok!');
      }
    };

    return (
      <div className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm bg-[#151F32] border border-slate-800 rounded-3xl p-8 shadow-2xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">EmeraldVault Terkunci</h1>
          <p className="text-sm text-slate-400 mt-1">Masukkan 6-Digit PIN Keamanan Anda</p>

          {!showRecoveryInput ? (
            <>
              <div className="flex justify-center gap-3 my-7">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`w-4 h-4 rounded-full transition-all ${
                      i < pinAttempt.length ? 'bg-emerald-400 scale-110' : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              {pinError && <p className="text-xs text-rose-400 mb-4">{pinError}</p>}
              <div className="grid grid-cols-3 gap-3">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, idx) => {
                  if (key === '') return <div key={idx} />;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (key === '⌫') setPinAttempt((p) => p.slice(0, -1));
                        else handlePinDigit(key);
                      }}
                      className="h-14 rounded-2xl bg-slate-800/80 hover:bg-slate-700 active:scale-95 text-lg font-semibold transition"
                    >
                      {key}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowRecoveryInput(true);
                  setPinError('');
                }}
                className="mt-6 text-xs text-emerald-400 hover:underline"
              >
                Lupa PIN? Gunakan 6-Karakter Recovery Code
              </button>
            </>
          ) : (
            <form onSubmit={handleVerifyRecovery} className="mt-6 space-y-4">
              <input
                type="text"
                maxLength={6}
                value={recoveryAttempt}
                onChange={(e) => setRecoveryAttempt(e.target.value.toUpperCase())}
                placeholder="KODE 6 KARAKTER"
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-center font-mono text-lg tracking-widest uppercase focus:outline-none focus:border-emerald-500"
              />
              {pinError && <p className="text-xs text-rose-400">{pinError}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition"
              >
                Buka & Nonaktifkan PIN
              </button>
              <button
                type="button"
                onClick={() => setShowRecoveryInput(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Kembali ke Input PIN
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (!state.onboarded) {
    return (
      <BlankSlateWizard
        onComplete={(wizardData) => {
          setState((prev) => ({
            ...prev,
            ...wizardData,
            onboarded: true
          }));
          if (wizardData.profile?.pinEnabled) setIsUnlocked(true);
        }}
        onSkip={() => {
          setState((prev) => ({ ...prev, onboarded: true }));
        }}
      />
    );
  }

  const themeBg = state.darkMode ? 'bg-[#0B1120] text-slate-100' : 'bg-[#F8FAFC] text-slate-900';
  const cardSurface = state.darkMode
    ? 'bg-[#151F32] border-slate-800/90 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900 shadow-sm';

  return (
    <div className={`min-h-screen ${themeBg} transition-colors duration-200 pb-24 lg:pb-8`}>
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
          <div className="px-5 py-3 rounded-2xl bg-slate-900 text-white border border-emerald-500/40 shadow-xl flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage.msg}</span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto lg:flex lg:gap-6 lg:px-6 lg:pt-6">
        <aside
          className={`hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] rounded-3xl border p-5 justify-between ${cardSurface}`}
        >
          <div>
            <div className="flex items-center gap-3 px-2 mb-8">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight leading-none">EmeraldVault</h1>
                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">Private Wealth OS</span>
              </div>
            </div>

            <nav className="space-y-1.5">
              {[
                { id: 'home', label: 'Beranda Utama', icon: Home },
                { id: 'assets', label: 'Aset & Kantong', icon: Wallet },
                { id: 'history', label: 'Mutasi & Struk', icon: History },
                { id: 'plan', label: 'Plan & RAB', icon: ClipboardList },
                { id: 'dash_loans', label: 'Menu Rentenir & Piutang', icon: HandCoins },
                { id: 'dash_autosplit', label: 'Aturan Auto-Split', icon: Sliders },
                { id: 'settings', label: 'Pengaturan Sistem', icon: Settings }
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSelectedAssetDetail(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition ${
                      active
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                        : state.darkMode
                        ? 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                setTxDefaultType('expense');
                setTxPrefillContact(null);
                setTxModalOpen(true);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Transaksi Baru</span>
            </button>
            <div
              className={`p-3 rounded-2xl border text-xs ${
                state.darkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between font-semibold mb-1">
                <span>Status Envelope</span>
                <span className="text-emerald-500">100% Seimbang</span>
              </div>
              <p className="tabular-nums truncate">
                Dana Bebas: {formatIDR(accounting.unallocatedBalance, state.privacyMode)}
              </p>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 px-4 pt-4 lg:px-0 lg:pt-0">
          <header className="flex items-center justify-between gap-3 mb-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Siklus Gajian Tgl {state.profile.paydayDate || 25} • {accounting.daysLeft} hari lagi
              </p>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                Halo, {state.profile.name || 'Pemilik Vault'}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setPaydayModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Gajian</span>
              </button>

              <button
                onClick={() => setNotifOpen(true)}
                title="Notifikasi Jatuh Tempo"
                className={`relative p-2.5 rounded-xl border transition ${cardSurface}`}
              >
                <Bell className="w-4 h-4" />
                {urgentAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {urgentAlerts.length}
                  </span>
                )}
              </button>

              <button
                onClick={() =>
                  downloadMonthlyRecapPNG(
                    {
                      totalAssets: accounting.totalAssets,
                      monthlyIncome: accounting.monthlyIncome,
                      monthlyExpense: accounting.monthlyExpense,
                      totalReceivables: accounting.totalReceivablesDue,
                      unallocatedBalance: accounting.unallocatedBalance,
                      buckets: state.buckets
                    },
                    state.profile.name,
                    getCurrentCycleKey()
                  )
                }
                title="Unduh Rekap Bulanan PNG"
                className={`p-2.5 rounded-xl border transition ${cardSurface}`}
              >
                <Download className="w-4 h-4" />
              </button>

              <button
                onClick={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
                title="Toggle Dark / Light Mode"
                className={`p-2.5 rounded-xl border transition ${cardSurface}`}
              >
                {state.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>
            </div>
          </header>

          <MainViewRouter
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            state={state}
            setState={setState}
            accounting={accounting}
            transactionsWithRunning={transactionsWithRunning}
            cardSurface={cardSurface}
            selectedAssetDetail={selectedAssetDetail}
            setSelectedAssetDetail={setSelectedAssetDetail}
            openTransactionModal={(type = 'expense', prefillContact = null) => {
              setTxDefaultType(type);
              setTxPrefillContact(prefillContact);
              setTxModalOpen(true);
            }}
            commitTransaction={commitTransaction}
            deleteTransaction={deleteTransaction}
            setReceiptTx={setReceiptTx}
            setReconcileModalOpen={setReconcileModalOpen}
            setAssetCreatorModal={setAssetCreatorModal}
            exportTransactionsCSV={exportTransactionsCSV}
            showToast={showToast}
          />
        </main>
      </div>

      <nav
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 py-2 flex items-center justify-around backdrop-blur-xl ${
          state.darkMode ? 'bg-[#0B1120]/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'assets', label: 'Aset', icon: Wallet },
          { id: 'add_fab', label: '', icon: Plus, isCenter: true },
          { id: 'plan', label: 'Plan & Tagihan', icon: ClipboardList },
          { id: 'settings', label: 'Lainnya', icon: Settings }
        ].map((nav) => {
          const Icon = nav.icon;
          if (nav.isCenter) {
            return (
              <button
                key={nav.id}
                onClick={() => {
                  setTxDefaultType('expense');
                  setTxPrefillContact(null);
                  setTxModalOpen(true);
                }}
                className="-mt-7 w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg shadow-emerald-600/35 flex items-center justify-center active:scale-95 transition"
              >
                <Plus className="w-7 h-7" />
              </button>
            );
          }
          const isActive = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              onClick={() => {
                setActiveTab(nav.id);
                setSelectedAssetDetail(null);
              }}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-medium transition ${
                isActive ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{nav.label}</span>
            </button>
          );
        })}
      </nav>

      <GlobalModals
        state={state}
        setState={setState}
        cardSurface={cardSurface}
        txModalOpen={txModalOpen}
        setTxModalOpen={setTxModalOpen}
        txDefaultType={txDefaultType}
        txPrefillContact={txPrefillContact}
        commitTransaction={commitTransaction}
        paydayModalOpen={paydayModalOpen}
        setPaydayModalOpen={setPaydayModalOpen}
        receiptTx={receiptTx}
        setReceiptTx={setReceiptTx}
        notifOpen={notifOpen}
        setNotifOpen={setNotifOpen}
        urgentAlerts={urgentAlerts}
        reconcileModalOpen={reconcileModalOpen}
        setReconcileModalOpen={setReconcileModalOpen}
        assetCreatorModal={assetCreatorModal}
        setAssetCreatorModal={setAssetCreatorModal}
        showToast={showToast}
      />
    </div>
  );
}

function BlankSlateWizard({ onComplete, onSkip }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [baseSalaryStr, setBaseSalaryStr] = useState('');
  const [paydayDate, setPaydayDate] = useState('25');
  const [enablePin, setEnablePin] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [generatedRecovery] = useState(() => generateRecoveryCode());

  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState('mbanking');
  const [accBalanceStr, setAccBalanceStr] = useState('');

  const [bucketName, setBucketName] = useState('');
  const [bucketMode, setBucketMode] = useState('monthly');
  const [bucketLimitStr, setBucketLimitStr] = useState('');
  const [bucketInitialStr, setBucketInitialStr] = useState('');
  const [bucketColor] = useState('emerald');

  const handleFinish = () => {
    const accounts = [];
    if (accName.trim()) {
      accounts.push({
        id: generateId('ACC'),
        name: accName.trim(),
        type: accType,
        balance: parseFormattedNumber(accBalanceStr),
        depositoPrincipal: accType === 'deposito' ? parseFormattedNumber(accBalanceStr) : 0,
        depositoRate: 0,
        depositoTenor: 30,
        depositoMaturity: getLocalDateOnly(new Date(Date.now() + 30 * 86400000))
      });
    }

    const buckets = [];
    if (bucketName.trim()) {
      buckets.push({
        id: generateId('BKT'),
        name: bucketName.trim(),
        mode: bucketMode,
        monthlyLimit: parseFormattedNumber(bucketLimitStr),
        targetAmount: parseFormattedNumber(bucketLimitStr),
        balance: parseFormattedNumber(bucketInitialStr),
        color: bucketColor
      });
    }

    onComplete({
      profile: {
        name: name.trim(),
        baseSalary: parseFormattedNumber(baseSalaryStr),
        paydayDate: Math.min(31, Math.max(1, Number(paydayDate) || 25)),
        pinEnabled: enablePin && pinCode.length === 6,
        pinCode: enablePin && pinCode.length === 6 ? pinCode : '',
        recoveryCode: enablePin && pinCode.length === 6 ? generatedRecovery : ''
      },
      accounts,
      buckets
    });
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#151F32] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base">EmeraldVault Setup</h1>
              <p className="text-xs text-slate-400">Langkah {step} dari 3 • 100% Kustom Dinamis</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-medium text-slate-400 hover:text-emerald-400 transition"
          >
            Lewati & Masuk ke Dashboard →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-7">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1.5 rounded-full ${s <= step ? 'bg-emerald-500' : 'bg-slate-800'}`} />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-bold">1. Profil & Keamanan Vault</h2>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Panggilan Anda</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama Anda"
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Gaji Pokok Bulanan (Opsional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={baseSalaryStr}
                  onChange={(e) => setBaseSalaryStr(formatInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Tanggal Gajian (1–31)</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={paydayDate}
                  onChange={(e) => setPaydayDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Aktifkan Kunci 6-Digit PIN</p>
                  <p className="text-xs text-slate-400">Dilengkapi Recovery Code darurat</p>
                </div>
                <input
                  type="checkbox"
                  checked={enablePin}
                  onChange={(e) => setEnablePin(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500"
                />
              </div>
              {enablePin && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <input
                    type="password"
                    maxLength={6}
                    inputMode="numeric"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Masukkan 6 digit angka PIN"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm tracking-widest focus:outline-none focus:border-emerald-500"
                  />
                  <p className="text-xs text-amber-400">
                    Simpan Recovery Code Anda: <span className="font-mono font-bold">{generatedRecovery}</span>
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition"
            >
              Lanjut ke Akun Nyata →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-bold">2. Tambah Akun Nyata Pertama</h2>
            <p className="text-xs text-slate-400">Lokasi penyimpanan uang fisik/digital Anda (bisa ditambah kapan saja).</p>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Jenis Kanal</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CHANNEL_TYPES.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setAccType(ch.id)}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition ${
                      accType === ch.id
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Akun / Bank / Dompet</label>
              <input
                type="text"
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                placeholder="Nama institusi atau dompet tunai"
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Saldo Awal Saat Ini (Rp)</label>
              <input
                type="text"
                inputMode="numeric"
                value={accBalanceStr}
                onChange={(e) => setAccBalanceStr(formatInputNumber(e.target.value))}
                placeholder="0"
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3.5 rounded-xl bg-slate-800 text-sm font-medium"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition"
              >
                Lanjut ke Kantong Anggaran →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-bold">3. Buat Kantong Anggaran Pertama</h2>
            <p className="text-xs text-slate-400">
              Virtual Envelope Pool bebas dipakai membayar dari akun mana saja.
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Pos Kantong</label>
              <input
                type="text"
                value={bucketName}
                onChange={(e) => setBucketName(e.target.value)}
                placeholder="Nama kategori anggaran"
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Mode Kantong</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBucketMode('monthly')}
                  className={`p-3 rounded-xl border text-left transition ${
                    bucketMode === 'monthly'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <p className="text-xs font-bold">Bulanan Rutin</p>
                  <p className="text-[11px] opacity-80 mt-0.5">Mendukung Auto-Sweep akhir bulan</p>
                </button>
                <button
                  type="button"
                  onClick={() => setBucketMode('sinking')}
                  className={`p-3 rounded-xl border text-left transition ${
                    bucketMode === 'sinking'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <p className="text-xs font-bold">Sinking Fund</p>
                  <p className="text-[11px] opacity-80 mt-0.5">Akumulasi target tanpa alarm overbudget</p>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  {bucketMode === 'monthly' ? 'Plafon Bulanan (Rp)' : 'Target Akumulasi (Rp)'}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={bucketLimitStr}
                  onChange={(e) => setBucketLimitStr(formatInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Alokasi Saldo Awal (Rp)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={bucketInitialStr}
                  onChange={(e) => setBucketInitialStr(formatInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-3.5 rounded-xl bg-slate-800 text-sm font-medium"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition"
              >
                Selesai & Masuk EmeraldVault
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MainViewRouter({
  activeTab,
  setActiveTab,
  state,
  setState,
  accounting,
  transactionsWithRunning,
  cardSurface,
  selectedAssetDetail,
  setSelectedAssetDetail,
  openTransactionModal,
  commitTransaction,
  deleteTransaction,
  setReceiptTx,
  setReconcileModalOpen,
  setAssetCreatorModal,
  exportTransactionsCSV,
  showToast
}) {
  if (activeTab === 'dash_daily') {
    return (
      <DailySafeDashboardView
        state={state}
        setState={setState}
        accounting={accounting}
        cardSurface={cardSurface}
        onBack={() => setActiveTab('home')}
        commitTransaction={commitTransaction}
        showToast={showToast}
      />
    );
  }

  if (activeTab === 'dash_autosplit') {
    return (
      <AutoSplitDashboardView
        state={state}
        setState={setState}
        cardSurface={cardSurface}
        onBack={() => setActiveTab('home')}
        showToast={showToast}
      />
    );
  }

  if (activeTab === 'dash_loans') {
    return (
      <ReceivablesRentenirDashboardView
        state={state}
        setState={setState}
        accounting={accounting}
        cardSurface={cardSurface}
        onBack={() => setActiveTab('home')}
        commitTransaction={commitTransaction}
        showToast={showToast}
      />
    );
  }

  if (activeTab === 'assets') {
    return (
      <AssetsSubLedgerView
        state={state}
        setState={setState}
        accounting={accounting}
        transactionsWithRunning={transactionsWithRunning}
        cardSurface={cardSurface}
        selectedAssetDetail={selectedAssetDetail}
        setSelectedAssetDetail={setSelectedAssetDetail}
        setAssetCreatorModal={setAssetCreatorModal}
        setReceiptTx={setReceiptTx}
        showToast={showToast}
      />
    );
  }

  if (activeTab === 'history') {
    return (
      <HistoryLedgerView
        state={state}
        transactionsWithRunning={transactionsWithRunning}
        cardSurface={cardSurface}
        onBack={() => setActiveTab('home')}
        setReceiptTx={setReceiptTx}
        deleteTransaction={deleteTransaction}
        exportTransactionsCSV={exportTransactionsCSV}
      />
    );
  }

  if (activeTab === 'plan') {
    return (
      <PlanAndBillsView
        state={state}
        setState={setState}
        cardSurface={cardSurface}
        commitTransaction={commitTransaction}
        showToast={showToast}
      />
    );
  }

  if (activeTab === 'settings') {
    return (
      <SettingsView
        state={state}
        setState={setState}
        accounting={accounting}
        cardSurface={cardSurface}
        setReconcileModalOpen={setReconcileModalOpen}
        setAssetCreatorModal={setAssetCreatorModal}
        showToast={showToast}
      />
    );
  }

  const quickServices = [
    {
      id: 'svc_bucket',
      label: 'Buat Kantong',
      icon: Layers,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      onClick: () => setAssetCreatorModal('bucket')
    },
    {
      id: 'svc_deposito',
      label: 'Buat Deposito',
      icon: Percent,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/10',
      onClick: () => setAssetCreatorModal('deposito')
    },
    {
      id: 'svc_mbanking',
      label: 'M-Banking',
      icon: Landmark,
      accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
      onClick: () => {
        setSelectedAssetDetail(null);
        setActiveTab('assets');
      }
    },
    {
      id: 'svc_digital',
      label: 'Digital Bank',
      icon: Building2,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      onClick: () => {
        setSelectedAssetDetail(null);
        setActiveTab('assets');
      }
    },
    {
      id: 'svc_ewallet',
      label: 'E-Wallet',
      icon: Smartphone,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
      onClick: () => {
        setSelectedAssetDetail(null);
        setActiveTab('assets');
      }
    },
    {
      id: 'svc_cash',
      label: 'Cash / Tunai',
      icon: Banknote,
      accent: 'text-slate-700 dark:text-slate-300 bg-slate-500/15',
      onClick: () => setReconcileModalOpen(true)
    },
    {
      id: 'svc_rentenir',
      label: 'Menu Rentenir',
      icon: HandCoins,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
      onClick: () => setActiveTab('dash_loans')
    },
    {
      id: 'svc_rab',
      label: 'Plan & RAB',
      icon: ClipboardList,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/10',
      onClick: () => setActiveTab('plan')
    }
  ];

  const activeVariableRulesCount = state.variableRules.filter((r) => r.active !== false).length;
  const totalVariableSplitPct = state.variableRules
    .filter((r) => r.active !== false)
    .reduce((s, r) => s + (Number(r.percent) || 0), 0);

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-900 text-white p-6 sm:p-7 shadow-xl shadow-emerald-950/20 relative overflow-hidden">
        <div className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-emerald-400/15 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-emerald-200 text-xs font-medium mb-1.5">
              <span>TOTAL KEKAYAAN BERSIH</span>
              <button
                type="button"
                onClick={() => setState((prev) => ({ ...prev, privacyMode: !prev.privacyMode }))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
                title={state.privacyMode ? 'Tampilkan Nominal' : 'Sembunyikan Nominal'}
              >
                {state.privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
              {formatIDR(accounting.totalAssets, state.privacyMode)}
            </h3>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3 text-xs text-emerald-100/90 tabular-nums">
              <span>
                Terkunci di Kantong: <strong>{formatIDR(accounting.totalAllocated, state.privacyMode)}</strong>
              </span>
              <span>
                Dana Bebas: <strong>{formatIDR(accounting.unallocatedBalance, state.privacyMode)}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openTransactionModal('income', null)}
              className="flex flex-col items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/15 text-xs font-semibold transition active:scale-95"
            >
              <ArrowDownLeft className="w-5 h-5 text-emerald-300" />
              <span>Isi Saldo</span>
            </button>
            <button
              type="button"
              onClick={() => openTransactionModal('transfer_external', null)}
              className="flex flex-col items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-950/30 transition active:scale-95"
            >
              <ArrowLeftRight className="w-5 h-5" />
              <span>Transfer</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="flex flex-col items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/15 text-xs font-semibold transition active:scale-95"
            >
              <History className="w-5 h-5 text-teal-200" />
              <span>Riwayat</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => setActiveTab('dash_daily')}
          className={`group text-left rounded-2xl border p-4 transition hover:border-emerald-500/70 active:scale-[0.99] ${cardSurface}`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Daily Safe-to-Spend
            </span>
            <span className="w-7 h-7 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:translate-x-0.5 transition">
              <ChevronRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums tracking-tight">
            {formatIDR(accounting.remainingDailyLimit, state.privacyMode)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Limit harian {formatIDR(accounting.dailySafeToSpend, state.privacyMode)} • Terpakai{' '}
            {formatIDR(accounting.spentToday, state.privacyMode)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('dash_autosplit')}
          className={`group text-left rounded-2xl border p-4 transition hover:border-emerald-500/70 active:scale-[0.99] ${cardSurface}`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Pemasukan Variabel / Auto-Split
            </span>
            <span className="w-7 h-7 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center group-hover:translate-x-0.5 transition">
              <ChevronRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums tracking-tight">
            {activeVariableRulesCount} Aturan ({totalVariableSplitPct}%)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Kelola alih dana gaji, potongan variabel & auto-sweep
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('dash_loans')}
          className={`group text-left rounded-2xl border p-4 transition hover:border-emerald-500/70 active:scale-[0.99] ${cardSurface}`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Piutang Aktif & Tagihan
            </span>
            <span className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:translate-x-0.5 transition">
              <ChevronRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums tracking-tight">
            {formatIDR(accounting.totalReceivablesDue, state.privacyMode)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {accounting.activeReceivables.length} pinjaman/talangan aktif • Buka Menu Rentenir
          </p>
        </button>
      </section>

      <section className={`rounded-3xl border p-5 ${cardSurface}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Layanan Cepat</h3>
          <span className="text-[11px] text-slate-400">Akses instan kanal & fitur</span>
        </div>
        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          {quickServices.map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={svc.onClick}
                className="flex flex-col items-center gap-2 p-2.5 rounded-2xl hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition active:scale-95"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${svc.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-center leading-tight">{svc.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className={`lg:col-span-5 rounded-3xl border p-5 ${cardSurface}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Kontak Favorit</h3>
            <button
              type="button"
              onClick={() => openTransactionModal('transfer_external', null)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              + Transfer Baru
            </button>
          </div>
          {state.contacts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Belum ada kontak tersimpan. Centang <strong>"Simpan ke Kontak Favorit"</strong> saat transfer ke penerima baru.
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {state.contacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openTransactionModal('transfer_external', c)}
                  className={`shrink-0 w-28 p-3 rounded-2xl border text-left transition hover:border-emerald-500 ${
                    state.darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center mb-2">
                    {c.name.slice(0, 2).toUpperCase()}
                  </div>
                  <p className="text-xs font-bold truncate">{c.name}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate uppercase mt-0.5">
                    {c.platform || c.channel}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className={`lg:col-span-7 rounded-3xl border p-5 ${cardSurface}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Transaksi Terakhir</h3>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
            >
              <span>Lihat semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {transactionsWithRunning.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Belum ada mutasi tercatat. Tekan tombol <strong>Transaksi Baru</strong> atau <strong>Isi Saldo</strong> untuk memulai.
            </div>
          ) : (
            <div className="space-y-2.5">
              {transactionsWithRunning.slice(0, 5).map((tx) => {
                const isCredit = tx.type === 'income' || tx.type === 'loan_repay';
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setReceiptTx(tx)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition hover:border-emerald-500/60 ${
                      state.darkMode ? 'bg-slate-900/45 border-slate-800/80' : 'bg-slate-50/70 border-slate-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold truncate">
                          {tx.recipientName ? `${tx.recipientName} • ${tx.note || 'Transfer'}` : tx.note || tx.type}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {formatDateTimeWIB(tx.timestamp)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p
                        className={`text-xs sm:text-sm font-bold ${
                          isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatIDR(tx.amount, state.privacyMode)}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Saldo: {formatIDR(tx.runningBalance, state.privacyMode)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function DailySafeDashboardView({ state, setState, accounting, cardSurface, onBack, commitTransaction, showToast }) {
  const [billName, setBillName] = useState('');
  const [billAmountStr, setBillAmountStr] = useState('');
  const [billDueDate, setBillDueDate] = useState(getLocalDateOnly());
  const [billAccountId, setBillAccountId] = useState(state.accounts[0]?.id || '');
  const [billBucketId, setBillBucketId] = useState(state.buckets[0]?.id || '');

  const handleAddBill = (e) => {
    e.preventDefault();
    const amt = parseFormattedNumber(billAmountStr);
    if (!billName.trim() || amt <= 0) return;

    setState((prev) => ({
      ...prev,
      bills: [
        ...prev.bills,
        {
          id: generateId('BILL'),
          name: billName.trim(),
          amount: amt,
          dueDate: billDueDate,
          accountId: billAccountId,
          bucketId: billBucketId,
          paidThisCycle: false
        }
      ]
    }));
    setBillName('');
    setBillAmountStr('');
    showToast('Pengingat tagihan berhasil ditambahkan');
  };

  const handlePayBillOneClick = (bill) => {
    const accId = bill.accountId || state.accounts[0]?.id || '';
    if (!accId) {
      showToast('Tambahkan minimal 1 akun nyata terlebih dahulu');
      return;
    }
    commitTransaction({
      type: 'expense',
      amount: bill.amount,
      accountId: accId,
      bucketId: bill.bucketId || '',
      note: `Bayar Tagihan: ${bill.name}`,
      timestamp: new Date().toISOString()
    });
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === bill.id ? { ...b, paidThisCycle: true } : b))
    }));
    showToast(`Tagihan "${bill.name}" lunas & struk siap diunduh`);
  };

  const handleDeleteBill = (billId) => {
    setState((prev) => ({
      ...prev,
      bills: prev.bills.filter((b) => b.id !== billId)
    }));
    showToast('Pengingat tagihan dihapus');
  };

  const todayNorm = normalizeStartOfDay(new Date());

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className={`p-2.5 rounded-xl border transition ${cardSurface}`}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-lg font-bold">Dashboard Pengingat Harian & Bulanan</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor Daily Safe-to-Spend & jadwal jatuh tempo tagihan 1-klik
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">SISA AMAN HARI INI</p>
          <p className="text-2xl font-extrabold tabular-nums mt-1">
            {formatIDR(accounting.remainingDailyLimit, state.privacyMode)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Dari limit harian {formatIDR(accounting.dailySafeToSpend, state.privacyMode)}
          </p>
        </div>
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-semibold text-slate-500">TERPAKAI HARI INI</p>
          <p className="text-2xl font-extrabold tabular-nums mt-1">
            {formatIDR(accounting.spentToday, state.privacyMode)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Dana talangan dikecualikan dari rasio</p>
        </div>
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">SISA HARI MENUJU GAJIAN</p>
          <p className="text-2xl font-extrabold tabular-nums mt-1">{accounting.daysLeft} Hari</p>
          <p className="text-xs text-slate-400 mt-1">Siklus gajian tanggal {state.profile.paydayDate || 25}</p>
        </div>
      </div>

      <form onSubmit={handleAddBill} className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-500" />
          <span>+ Tambah Pengingat Baru</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={billName}
            onChange={(e) => setBillName(e.target.value)}
            placeholder="Nama tagihan / pengingat"
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
          />
          <input
            type="text"
            inputMode="numeric"
            value={billAmountStr}
            onChange={(e) => setBillAmountStr(formatInputNumber(e.target.value))}
            placeholder="Nominal (Rp)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
          />
          <input
            type="date"
            value={billDueDate}
            onChange={(e) => setBillDueDate(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
          />
          <select
            value={billAccountId}
            onChange={(e) => setBillAccountId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
          >
            <option value="">Pilih Akun Bayar</option>
            {state.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select
            value={billBucketId}
            onChange={(e) => setBillBucketId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
          >
            <option value="">Kantong (Opsional)</option>
            {state.buckets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          Simpan Pengingat
        </button>
      </form>

      <div className={`rounded-3xl border p-5 space-y-3 ${cardSurface}`}>
        <h3 className="text-sm font-bold mb-2">Daftar Tagihan & Pengingat Aktif</h3>
        {state.bills.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">Belum ada pengingat tagihan tersimpan.</p>
        ) : (
          state.bills.map((bill) => {
            const diffDays = Math.round((normalizeStartOfDay(bill.dueDate) - todayNorm) / (1000 * 60 * 60 * 24));
            let badgeText = `${diffDays} hari lagi`;
            let badgeStyle = 'bg-slate-500/15 text-slate-500';
            if (bill.paidThisCycle) {
              badgeText = 'Lunas Siklus Ini';
              badgeStyle = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
            } else if (diffDays <= 0) {
              badgeText = diffDays === 0 ? 'Jatuh Tempo Hari Ini' : `Terlambat ${Math.abs(diffDays)} hari`;
              badgeStyle = 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
            } else if (diffDays <= 3) {
              badgeText = `H-${diffDays} Jatuh Tempo`;
              badgeStyle = 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
            }

            return (
              <div
                key={bill.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border ${
                  state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{bill.name}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badgeStyle}`}>
                      {badgeText}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    Jatuh tempo: {formatShortDate(bill.dueDate)} • Nominal:{' '}
                    <strong>{formatIDR(bill.amount, state.privacyMode)}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!bill.paidThisCycle && (
                    <button
                      type="button"
                      onClick={() => handlePayBillOneClick(bill)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                    >
                      Bayar Tagihan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteBill(bill.id)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function AutoSplitDashboardView({ state, setState, cardSurface, onBack, showToast }) {
  const [subTab, setSubTab] = useState('salary');
  const [salBucketId, setSalBucketId] = useState(state.buckets[0]?.id || '');
  const [salAmountStr, setSalAmountStr] = useState('');
  const [varBucketId, setVarBucketId] = useState(state.buckets[0]?.id || '');
  const [varPercent, setVarPercent] = useState(20);

  const addSalaryRule = (e) => {
    e.preventDefault();
    const amt = parseFormattedNumber(salAmountStr);
    if (!salBucketId || amt <= 0) return;
    setState((prev) => ({
      ...prev,
      salaryRules: [...prev.salaryRules, { id: generateId('SR'), bucketId: salBucketId, amount: amt }]
    }));
    setSalAmountStr('');
    showToast('Aturan alih dana gaji ditambahkan');
  };

  const addVariableRule = (e) => {
    e.preventDefault();
    if (!varBucketId || Number(varPercent) <= 0) return;
    setState((prev) => ({
      ...prev,
      variableRules: [
        ...prev.variableRules,
        { id: generateId('VR'), bucketId: varBucketId, percent: Number(varPercent), active: true }
      ]
    }));
    showToast('Aturan potongan pemasukan variabel ditambahkan');
  };

  const runManualSweepSimulation = () => {
    const monthlyBuckets = state.buckets.filter((b) => b.mode === 'monthly');
    const totalSwept = monthlyBuckets.reduce((sum, b) => sum + Math.max(0, Number(b.balance) || 0), 0);

    setState((prev) => {
      const nextBuckets = prev.buckets.map((b) => {
        if (b.mode !== 'monthly') return b;
        return { ...b, balance: 0 };
      });

      const finalBuckets = nextBuckets.map((b) => {
        if (prev.sweepRules.destinationType === 'bucket' && b.id === prev.sweepRules.destinationBucketId) {
          return { ...b, balance: b.balance + totalSwept };
        }
        return b;
      });

      return {
        ...prev,
        buckets: finalBuckets,
        automationLogs: [
          {
            id: generateId('LOG'),
            timestamp: new Date().toISOString(),
            title: 'Eksekusi Auto-Sweep Sisa Saldo Akhir Bulan',
            detail: `Menyapu ${formatIDR(totalSwept)} dari kantong bulanan ke ${
              prev.sweepRules.destinationType === 'bucket' ? 'Kantong Target' : 'Saldo Bebas (Unallocated)'
            }`
          },
          ...prev.automationLogs
        ]
      };
    });

    showToast(`Simulasi Auto-Sweep berhasil memproses ${formatIDR(totalSwept)}`);
  };

  const totalVarPct = state.variableRules
    .filter((r) => r.active !== false)
    .reduce((s, r) => s + (Number(r.percent) || 0), 0);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className={`p-2.5 rounded-xl border transition ${cardSurface}`}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold">Dashboard Potongan & Alih Dana Otomatis</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kendali aturan alokasi gaji pokok, potongan variabel & auto-sweep akhir bulan
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={runManualSweepSimulation}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Jalankan Simulasi / Eksekusi Manual</span>
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'salary', label: 'a. Aturan Alih Dana Gaji Pokok' },
          { id: 'variable', label: `b. Aturan Pemasukan Variabel (${totalVarPct}%)` },
          { id: 'sweep', label: 'c. Aturan Auto-Sweep Akhir Bulan' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition ${
              subTab === t.id ? 'bg-emerald-600 text-white shadow-sm' : `${cardSurface} border`
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'salary' && (
        <div className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
          <h3 className="text-sm font-bold">Aturan Alih Dana Gaji Pokok</h3>
          <form onSubmit={addSalaryRule} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={salBucketId}
              onChange={(e) => setSalBucketId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
            >
              <option value="">Pilih Kantong Tujuan</option>
              {state.buckets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              inputMode="numeric"
              value={salAmountStr}
              onChange={(e) => setSalAmountStr(formatInputNumber(e.target.value))}
              placeholder="Nominal alokasi per gajian (Rp)"
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              + Tambah Aturan Gaji
            </button>
          </form>

          <div className="space-y-2 pt-2">
            {state.salaryRules.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada aturan alih dana gaji pokok.</p>
            ) : (
              state.salaryRules.map((r) => {
                const b = state.buckets.find((x) => x.id === r.bucketId);
                return (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                      state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{b?.name || 'Kantong Terhapus'}</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                        {formatIDR(r.amount, state.privacyMode)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          salaryRules: prev.salaryRules.filter((item) => item.id !== r.id)
                        }))
                      }
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {subTab === 'variable' && (
        <div className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Aturan Potongan Pemasukan Variabel (Lemburan / Freelance)</h3>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                totalVarPct === 100
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              }`}
            >
              Total Alokasi: {totalVarPct}%
            </span>
          </div>

          <form onSubmit={addVariableRule} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <select
              value={varBucketId}
              onChange={(e) => setVarBucketId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
            >
              <option value="">Pilih Kantong Tujuan</option>
              {state.buckets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={100}
                value={varPercent}
                onChange={(e) => setVarPercent(Number(e.target.value))}
                className="flex-1 accent-emerald-600"
              />
              <span className="text-sm font-bold tabular-nums w-12 text-right">{varPercent}%</span>
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              + Tambah Potongan Variabel
            </button>
          </form>

          <div className="space-y-2 pt-2">
            {state.variableRules.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada aturan potongan pemasukan variabel.</p>
            ) : (
              state.variableRules.map((r) => {
                const b = state.buckets.find((x) => x.id === r.bucketId);
                return (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                      state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={r.active !== false}
                        onChange={() =>
                          setState((prev) => ({
                            ...prev,
                            variableRules: prev.variableRules.map((item) =>
                              item.id === r.id ? { ...item, active: item.active === false } : item
                            )
                          }))
                        }
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <div>
                        <p className="text-sm font-semibold">{b?.name || 'Kantong Terhapus'}</p>
                        <p className="text-xs text-teal-600 dark:text-teal-400 font-bold tabular-nums">{r.percent}%</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          variableRules: prev.variableRules.filter((item) => item.id !== r.id)
                        }))
                      }
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {subTab === 'sweep' && (
        <div className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
          <h3 className="text-sm font-bold">Aturan Auto-Sweep Sisa Saldo Akhir Bulan</h3>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60">
            <div>
              <p className="text-sm font-semibold">Aktifkan Sapu Otomatis Sisa Kantong Bulanan</p>
              <p className="text-xs text-slate-400">Memindahkan sisa saldo pos bulanan saat siklus berganti</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(state.sweepRules.enabled)}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  sweepRules: { ...prev.sweepRules, enabled: e.target.checked }
                }))
              }
              className="w-5 h-5 accent-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Tujuan Penyapuan Sisa</label>
              <select
                value={state.sweepRules.destinationType}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    sweepRules: { ...prev.sweepRules, destinationType: e.target.value }
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <option value="unallocated">Saldo Bebas (Unallocated Pool)</option>
                <option value="bucket">Kantong Anggaran Tertentu</option>
              </select>
            </div>
            {state.sweepRules.destinationType === 'bucket' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Pilih Kantong Tujuan</label>
                <select
                  value={state.sweepRules.destinationBucketId}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      sweepRules: { ...prev.sweepRules, destinationBucketId: e.target.value }
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                >
                  <option value="">Pilih Kantong</option>
                  {state.buckets.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      <div className={`rounded-3xl border p-5 space-y-3 ${cardSurface}`}>
        <h3 className="text-sm font-bold">Log Riwayat Eksekusi Otomatis</h3>
        {state.automationLogs.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">Belum ada riwayat eksekusi otomatis.</p>
        ) : (
          state.automationLogs.map((log) => (
            <div
              key={log.id}
              className={`p-3.5 rounded-2xl border text-xs ${
                state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>{log.title}</span>
                <span className="text-[11px] text-slate-400">{formatDateTimeWIB(log.timestamp)}</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 mt-1">{log.detail}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ReceivablesRentenirDashboardView({ state, setState, accounting, cardSurface, onBack, commitTransaction, showToast }) {
  const [loanTab, setLoanTab] = useState('active');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [borrowerName, setBorrowerName] = useState('');
  const [reason, setReason] = useState('');
  const [principalStr, setPrincipalStr] = useState('');
  const [sourceAccountId, setSourceAccountId] = useState(state.accounts[0]?.id || '');
  const [sourceBucketId, setSourceBucketId] = useState(state.buckets[0]?.id || '');
  const [startDate, setStartDate] = useState(getLocalDateOnly());
  const [dueDate, setDueDate] = useState(getLocalDateOnly(new Date(Date.now() + 30 * 86400000)));
  const [interestPreset, setInterestPreset] = useState('0');
  const [customInterest, setCustomInterest] = useState('1.5');
  const [penaltyType, setPenaltyType] = useState('none');
  const [penaltyAmountStr, setPenaltyAmountStr] = useState('');

  const [repayLoanId, setRepayLoanId] = useState(null);
  const [repayAmountStr, setRepayAmountStr] = useState('');
  const [repayAccountId, setRepayAccountId] = useState(state.accounts[0]?.id || '');

  const handleCreateLoan = (e) => {
    e.preventDefault();
    const principal = parseFormattedNumber(principalStr);
    if (!borrowerName.trim() || principal <= 0) return;

    const rate = interestPreset === 'custom' ? Number(customInterest) || 0 : Number(interestPreset) || 0;
    const penaltyAmt = parseFormattedNumber(penaltyAmountStr);

    const newLoan = {
      id: generateId('LOAN'),
      kind: rate > 0 || penaltyType !== 'none' ? 'rentenir' : 'talangan',
      borrowerName: borrowerName.trim(),
      reason: reason.trim() || 'Pinjaman / Talangan',
      principal,
      paidPrincipal: 0,
      paidInterest: 0,
      paidPenalty: 0,
      monthlyInterestRate: rate,
      penaltyType,
      penaltyAmount: penaltyAmt,
      sourceAccountId,
      sourceBucketId,
      startDate,
      dueDate,
      status: 'active',
      history: []
    };

    if (sourceAccountId) {
      commitTransaction({
        type: 'loan_disburse',
        amount: principal,
        accountId: sourceAccountId,
        bucketId: sourceBucketId || '',
        recipientName: borrowerName.trim(),
        note: `Pinjaman (${rate}%/bln): ${reason.trim() || borrowerName.trim()}`,
        timestamp: new Date().toISOString()
      });
    }

    setState((prev) => ({
      ...prev,
      receivables: [newLoan, ...prev.receivables]
    }));

    setBorrowerName('');
    setReason('');
    setPrincipalStr('');
    setPenaltyAmountStr('');
    setShowCreateForm(false);
    showToast(`Pinjaman untuk ${newLoan.borrowerName} berhasil dicatat`);
  };

  const handleProcessRepayment = (e) => {
    e.preventDefault();
    const loan = state.receivables.find((r) => r.id === repayLoanId);
    if (!loan) return;

    const payment = parseFormattedNumber(repayAmountStr);
    if (payment <= 0) return;

    const metrics = calculateLoanMetrics(loan);
    let remainingPayment = Math.min(payment, metrics.totalDue);

    const payPenalty = Math.min(remainingPayment, metrics.remainingPenalty);
    remainingPayment -= payPenalty;

    const payInterest = Math.min(remainingPayment, metrics.remainingInterest);
    remainingPayment -= payInterest;

    const payPrincipal = Math.min(remainingPayment, metrics.remainingPrincipal);

    const actualPaidTotal = payPenalty + payInterest + payPrincipal;
    const nextPaidPenalty = (Number(loan.paidPenalty) || 0) + payPenalty;
    const nextPaidInterest = (Number(loan.paidInterest) || 0) + payInterest;
    const nextPaidPrincipal = (Number(loan.paidPrincipal) || 0) + payPrincipal;

    const nextTotalDue = Math.max(0, metrics.totalDue - actualPaidTotal);
    const isNowSettled = nextTotalDue === 0;

    const tx = commitTransaction({
      type: 'loan_repay',
      amount: actualPaidTotal,
      accountId: repayAccountId || state.accounts[0]?.id || '',
      bucketId: loan.sourceBucketId || '',
      recipientName: loan.borrowerName,
      note: isNowSettled
        ? `Pelunasan Lunas Piutang: ${loan.borrowerName}`
        : `Cicilan Piutang: ${loan.borrowerName}`,
      timestamp: new Date().toISOString()
    });

    setState((prev) => ({
      ...prev,
      receivables: prev.receivables.map((r) => {
        if (r.id !== loan.id) return r;
        return {
          ...r,
          paidPenalty: nextPaidPenalty,
          paidInterest: nextPaidInterest,
          paidPrincipal: nextPaidPrincipal,
          status: isNowSettled ? 'settled' : 'active',
          settledAt: isNowSettled ? new Date().toISOString() : null,
          history: [
            ...(r.history || []),
            {
              id: generateId('PAY'),
              date: new Date().toISOString(),
              total: actualPaidTotal,
              penaltyPaid: payPenalty,
              interestPaid: payInterest,
              principalPaid: payPrincipal,
              txId: tx.id
            }
          ]
        };
      })
    }));

    setRepayLoanId(null);
    setRepayAmountStr('');
    showToast(
      isNowSettled
        ? `Tagihan ${loan.borrowerName} LUNAS! Pindah ke arsip & tercatat di Mutasi.`
        : `Cicilan ${formatIDR(actualPaidTotal)} (Denda -> Bunga -> Pokok) tercatat.`
    );
  };

  const activeLoans = state.receivables.filter((r) => r.status === 'active');
  const settledLoans = state.receivables.filter((r) => r.status === 'settled');

  const summaryStats = useMemo(() => {
    let totalPrincipalActive = 0;
    let totalInterestPenaltyActive = 0;
    activeLoans.forEach((l) => {
      const m = calculateLoanMetrics(l);
      totalPrincipalActive += m.remainingPrincipal;
      totalInterestPenaltyActive += m.remainingInterest + m.remainingPenalty;
    });
    return { totalPrincipalActive, totalInterestPenaltyActive };
  }, [activeLoans]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className={`p-2.5 rounded-xl border transition ${cardSurface}`}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold">Dashboard Menu Rentenir & Talangan</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kalkulator bunga bulanan, skema denda keterlambatan & pelunasan Waterfall (Denda → Bunga → Pokok)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>+ Catat Pinjaman Baru</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-semibold text-slate-500">TOTAL POKOK DIPINJAMKAN</p>
          <p className="text-2xl font-extrabold tabular-nums mt-1">
            {formatIDR(summaryStats.totalPrincipalActive, state.privacyMode)}
          </p>
        </div>
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">BUNGA & DENDA BERJALAN</p>
          <p className="text-2xl font-extrabold tabular-nums mt-1">
            {formatIDR(summaryStats.totalInterestPenaltyActive, state.privacyMode)}
          </p>
        </div>
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">TOTAL TAGIHAN AKTIF</p>
          <p className="text-2xl font-extrabold tabular-nums mt-1">
            {formatIDR(accounting.totalReceivablesDue, state.privacyMode)}
          </p>
        </div>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateLoan} className={`rounded-3xl border p-5 space-y-4 animate-slide-up ${cardSurface}`}>
          <h3 className="text-sm font-bold">Form Pinjaman / Talangan Baru</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nama Peminjam</label>
              <input
                type="text"
                required
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                placeholder="Nama lengkap peminjam"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Alasan Pinjaman</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Keperluan / catatan"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nominal Pokok (Rp)</label>
              <input
                type="text"
                required
                inputMode="numeric"
                value={principalStr}
                onChange={(e) => setPrincipalStr(formatInputNumber(e.target.value))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Sumber Akun Pencairan</label>
              <select
                value={sourceAccountId}
                onChange={(e) => setSourceAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <option value="">Tidak potong akun (catat manual)</option>
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({formatIDR(a.balance, state.privacyMode)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Kantong yang Dipotong</label>
              <select
                value={sourceBucketId}
                onChange={(e) => setSourceBucketId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <option value="">Saldo Bebas (Unallocated)</option>
                {state.buckets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Tanggal Pinjam</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Jatuh Tempo</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Bunga per Bulan</label>
              <div className="flex gap-2">
                <select
                  value={interestPreset}
                  onChange={(e) => setInterestPreset(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                >
                  <option value="0">0% (Talangan Tanpa Bunga)</option>
                  <option value="0.5">0.5% / bulan</option>
                  <option value="0.8">0.8% / bulan</option>
                  <option value="1">1% / bulan</option>
                  <option value="custom">Custom %</option>
                </select>
                {interestPreset === 'custom' && (
                  <input
                    type="number"
                    step="0.1"
                    value={customInterest}
                    onChange={(e) => setCustomInterest(e.target.value)}
                    className="w-20 px-2.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Skema Denda Keterlambatan</label>
              <select
                value={penaltyType}
                onChange={(e) => setPenaltyType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <option value="none">Tanpa Denda</option>
                <option value="daily">Denda Harian (setelah jatuh tempo)</option>
                <option value="weekly">Denda Mingguan (setelah jatuh tempo)</option>
              </select>
            </div>

            {penaltyType !== 'none' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Nominal Denda per {penaltyType === 'daily' ? 'Hari' : 'Minggu'} (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={penaltyAmountStr}
                  onChange={(e) => setPenaltyAmountStr(formatInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              Simpan & Cairkan Pinjaman
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setLoanTab('active')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            loanTab === 'active' ? 'bg-emerald-600 text-white' : `${cardSurface} border`
          }`}
        >
          Pinjaman Aktif ({activeLoans.length})
        </button>
        <button
          type="button"
          onClick={() => setLoanTab('settled')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            loanTab === 'settled' ? 'bg-emerald-600 text-white' : `${cardSurface} border`
          }`}
        >
          Arsip Lunas ({settledLoans.length})
        </button>
      </div>

      {loanTab === 'active' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeLoans.length === 0 ? (
            <div className={`col-span-full rounded-3xl border p-10 text-center text-xs text-slate-400 ${cardSurface}`}>
              Tidak ada pinjaman atau talangan aktif saat ini.
            </div>
          ) : (
            activeLoans.map((loan) => {
              const m = calculateLoanMetrics(loan);
              const pctPaid = m.totalOriginal > 0 ? Math.min(100, Math.round((m.totalPaid / m.totalOriginal) * 100)) : 0;

              return (
                <div key={loan.id} className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        {loan.monthlyInterestRate > 0 ? `Bunga ${loan.monthlyInterestRate}% / bln` : 'Talangan 0%'}
                      </span>
                      <h3 className="text-base font-bold mt-1.5">{loan.borrowerName}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{loan.reason}</p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-[11px] text-slate-400">Sisa Tagihan</p>
                      <p className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
                        {formatIDR(m.totalDue, state.privacyMode)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 text-[11px] tabular-nums">
                    <div>
                      <span className="text-slate-400 block">Pokok</span>
                      <strong className="font-bold">{formatIDR(m.remainingPrincipal, state.privacyMode)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Bunga</span>
                      <strong className="font-bold">{formatIDR(m.remainingInterest, state.privacyMode)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Denda</span>
                      <strong className="font-bold text-rose-500">{formatIDR(m.remainingPenalty, state.privacyMode)}</strong>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1 tabular-nums">
                      <span>Jatuh tempo: {formatShortDate(loan.dueDate)}</span>
                      <span>{pctPaid}% Terbayar</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pctPaid}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRepayLoanId(loan.id);
                        setRepayAmountStr(formatInputNumber(m.totalDue));
                        setRepayAccountId(loan.sourceAccountId || state.accounts[0]?.id || '');
                      }}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                    >
                      Terima Cicilan / Pelunasan
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settledLoans.length === 0 ? (
            <div className={`col-span-full rounded-3xl border p-10 text-center text-xs text-slate-400 ${cardSurface}`}>
              Belum ada pinjaman yang lunas.
            </div>
          ) : (
            settledLoans.map((loan) => (
              <div key={loan.id} className={`rounded-3xl border p-5 opacity-90 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">
                      LUNAS
                    </span>
                    <h3 className="text-base font-bold mt-1">{loan.borrowerName}</h3>
                    <p className="text-xs text-slate-400">{loan.reason}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-xs text-slate-400">Pokok Awal</p>
                    <p className="text-sm font-bold">{formatIDR(loan.principal, state.privacyMode)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {repayLoanId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleProcessRepayment}
            className={`w-full max-w-md rounded-3xl border p-6 space-y-4 animate-slide-up ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Terima Cicilan / Pelunasan (Waterfall)</h3>
              <button type="button" onClick={() => setRepayLoanId(null)} className="p-1.5 rounded-lg hover:bg-slate-800/30">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Urutan prioritas otomatis: <strong>1. Denda → 2. Bunga → 3. Pokok</strong>. Jika sisa tagihan Rp 0, otomatis masuk arsip Lunas & tercatat di Mutasi.
            </p>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nominal Pembayaran Diterima (Rp)</label>
              <input
                type="text"
                required
                inputMode="numeric"
                value={repayAmountStr}
                onChange={(e) => setRepayAmountStr(formatInputNumber(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Masuk ke Akun Penerima</label>
              <select
                value={repayAccountId}
                onChange={(e) => setRepayAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
            >
              Konfirmasi Penerimaan Dana
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function AssetsSubLedgerView({
  state,
  setState,
  accounting,
  transactionsWithRunning,
  cardSurface,
  selectedAssetDetail,
  setSelectedAssetDetail,
  setAssetCreatorModal,
  setReceiptTx,
  showToast
}) {
  const [filterTab, setFilterTab] = useState('all');
  const [editingBucketLimitStr, setEditingBucketLimitStr] = useState('');
  const [editingAccountBalStr, setEditingAccountBalStr] = useState('');

  if (selectedAssetDetail) {
    if (selectedAssetDetail.kind === 'bucket') {
      const bucket = state.buckets.find((b) => b.id === selectedAssetDetail.id);
      if (!bucket) {
        setSelectedAssetDetail(null);
        return null;
      }
      const subTx = transactionsWithRunning.filter((t) => t.bucketId === bucket.id);

      const handleSaveBucketEdit = () => {
        const nextLimit = parseFormattedNumber(editingBucketLimitStr);
        setState((prev) => ({
          ...prev,
          buckets: prev.buckets.map((b) =>
            b.id === bucket.id ? { ...b, monthlyLimit: nextLimit, targetAmount: nextLimit } : b
          )
        }));
        setEditingBucketLimitStr('');
        showToast('Plafon/target kantong diperbarui');
      };

      const handleDeleteBucket = () => {
        setState((prev) => ({
          ...prev,
          buckets: prev.buckets.filter((b) => b.id !== bucket.id)
        }));
        setSelectedAssetDetail(null);
        showToast('Kantong dihapus & saldo kembali ke Dana Bebas');
      };

      return (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedAssetDetail(null)}
                className={`p-2.5 rounded-xl border ${cardSurface}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-500">
                  Sub-Ledger Kantong • {bucket.mode === 'sinking' ? 'Sinking Fund' : 'Bulanan Rutin'}
                </span>
                <h2 className="text-lg font-bold">{bucket.name}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingBucketLimitStr(formatInputNumber(bucket.monthlyLimit || bucket.targetAmount || 0))}
                className={`p-2.5 rounded-xl border ${cardSurface}`}
                title="Edit Plafon/Target"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDeleteBucket}
                className="p-2.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                title="Hapus Kantong"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className={`rounded-3xl border p-6 ${cardSurface}`}>
            <p className="text-xs text-slate-400">Saldo Terkumpul di Kantong</p>
            <p className="text-3xl font-extrabold tabular-nums mt-1">
              {formatIDR(bucket.balance, state.privacyMode)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {bucket.mode === 'sinking' ? 'Target Akumulasi:' : 'Plafon Bulanan:'}{' '}
              <strong>{formatIDR(bucket.monthlyLimit || bucket.targetAmount || 0, state.privacyMode)}</strong>
            </p>

            {editingBucketLimitStr !== '' && (
              <div className="flex gap-2 mt-4">
                <input
                  type="text"
                  inputMode="numeric"
                  value={editingBucketLimitStr}
                  onChange={(e) => setEditingBucketLimitStr(formatInputNumber(e.target.value))}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-700 text-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleSaveBucketEdit}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  Simpan
                </button>
              </div>
            )}
          </div>

          <div className={`rounded-3xl border p-5 space-y-2.5 ${cardSurface}`}>
            <h3 className="text-sm font-bold mb-2">Mutasi Khusus Kantong Ini</h3>
            {subTx.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Belum ada transaksi yang memotong atau mengisi kantong ini.</p>
            ) : (
              subTx.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setReceiptTx(tx)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left ${
                    state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <p className="text-xs sm:text-sm font-semibold">{tx.note || tx.type}</p>
                    <p className="text-[11px] text-slate-400">{formatDateTimeWIB(tx.timestamp)}</p>
                  </div>
                  <p className="text-xs sm:text-sm font-bold tabular-nums">{formatIDR(tx.amount, state.privacyMode)}</p>
                </button>
              ))
            )}
          </div>
        </div>
      );
    }

    if (selectedAssetDetail.kind === 'account') {
      const acc = state.accounts.find((a) => a.id === selectedAssetDetail.id);
      if (!acc) {
        setSelectedAssetDetail(null);
        return null;
      }
      const subTx = transactionsWithRunning.filter((t) => t.accountId === acc.id || t.toAccountId === acc.id);
      const netInterest =
        acc.type === 'deposito'
          ? calculateNetDepositoInterest(acc.depositoPrincipal || acc.balance, acc.depositoRate, acc.depositoTenor)
          : 0;

      const handleWithdrawInterest = () => {
        if (netInterest <= 0) return;
        setState((prev) => ({
          ...prev,
          accounts: prev.accounts.map((a) => (a.id === acc.id ? { ...a, balance: a.balance + netInterest } : a)),
          transactions: [
            {
              id: generateId('TRX'),
              timestamp: new Date().toISOString(),
              type: 'income',
              amount: netInterest,
              accountId: acc.id,
              note: `Pencairan Bunga Bersih Deposito (pajak 20%): ${acc.name}`
            },
            ...prev.transactions
          ]
        }));
        showToast(`Bunga bersih ${formatIDR(netInterest)} dicairkan ke ${acc.name}`);
      };

      const handleDeleteAccount = () => {
        setState((prev) => ({
          ...prev,
          accounts: prev.accounts.filter((a) => a.id !== acc.id)
        }));
        setSelectedAssetDetail(null);
        showToast('Akun dihapus');
      };

      return (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedAssetDetail(null)}
                className={`p-2.5 rounded-xl border ${cardSurface}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-500">{acc.type}</span>
                <h2 className="text-lg font-bold">{acc.name}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingAccountBalStr(formatInputNumber(acc.balance))}
                className={`p-2.5 rounded-xl border ${cardSurface}`}
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="p-2.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className={`rounded-3xl border p-6 space-y-3 ${cardSurface}`}>
            <p className="text-xs text-slate-400">Saldo Akun Saat Ini</p>
            <p className="text-3xl font-extrabold tabular-nums">{formatIDR(acc.balance, state.privacyMode)}</p>

            {editingAccountBalStr !== '' && (
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={editingAccountBalStr}
                  onChange={(e) => setEditingAccountBalStr(formatInputNumber(e.target.value))}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-700 text-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = parseFormattedNumber(editingAccountBalStr);
                    setState((prev) => ({
                      ...prev,
                      accounts: prev.accounts.map((a) => (a.id === acc.id ? { ...a, balance: val } : a))
                    }));
                    setEditingAccountBalStr('');
                    showToast('Saldo akun diperbarui');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  Simpan Saldo
                </button>
              </div>
            )}

            {acc.type === 'deposito' && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 mt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Bunga p.a. / Tenor</span>
                  <span className="font-bold">
                    {acc.depositoRate || 0}% p.a. • {acc.depositoTenor || 30} Hari
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Jatuh Tempo</span>
                  <span className="font-bold">{formatShortDate(acc.depositoMaturity)}</span>
                </div>
                <div className="flex justify-between text-sm pt-1 border-t border-emerald-500/20">
                  <span className="font-semibold">Estimasi Bunga Bersih (setelah pajak 20%)</span>
                  <span className="font-extrabold text-emerald-500 tabular-nums">
                    {formatIDR(netInterest, state.privacyMode)}
                  </span>
                </div>
                {netInterest > 0 && (
                  <button
                    type="button"
                    onClick={handleWithdrawInterest}
                    className="w-full mt-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                  >
                    Cairkan Bunga Bersih ke Akun Ini
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={`rounded-3xl border p-5 space-y-2.5 ${cardSurface}`}>
            <h3 className="text-sm font-bold mb-2">Mutasi Akun Ini</h3>
            {subTx.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Belum ada mutasi pada akun ini.</p>
            ) : (
              subTx.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setReceiptTx(tx)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left ${
                    state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <p className="text-xs sm:text-sm font-semibold">{tx.note || tx.type}</p>
                    <p className="text-[11px] text-slate-400">{formatDateTimeWIB(tx.timestamp)}</p>
                  </div>
                  <p className="text-xs sm:text-sm font-bold tabular-nums">{formatIDR(tx.amount, state.privacyMode)}</p>
                </button>
              ))
            )}
          </div>
        </div>
      );
    }
  }

  return (
    <div className="space-y-5 relative">
      <div className={`rounded-3xl border p-6 ${cardSurface}`}>
        <p className="text-xs font-semibold text-slate-400">TOTAL KEKAYAAN BERSIH</p>
        <p className="text-3xl font-extrabold tabular-nums mt-1">
          {formatIDR(accounting.totalAssets, state.privacyMode)}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'buckets', label: `Kantong (${state.buckets.length})` },
            { id: 'accounts', label: `Akun & Deposito (${state.accounts.length})` }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterTab(f.id)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterTab === f.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {(filterTab === 'all' || filterTab === 'buckets') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Kantong Pengaman Anggaran</h3>
            <button
              type="button"
              onClick={() => setAssetCreatorModal('bucket')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400"
            >
              + Kantong Baru
            </button>
          </div>
          {state.buckets.length === 0 ? (
            <div className={`rounded-2xl border p-6 text-center text-xs text-slate-400 ${cardSurface}`}>
              Belum ada kantong anggaran. Tekan tombol <strong>+</strong> di pojok kanan bawah untuk membuat kantong.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5">
              {state.buckets.map((b) => {
                const palette = PASTEL_COLORS.find((p) => p.id === b.color) || PASTEL_COLORS[0];
                const cap = Number(b.monthlyLimit || b.targetAmount) || 0;
                const progress = cap > 0 ? Math.min(100, Math.round((b.balance / cap) * 100)) : 0;
                const isOverbudget = b.mode === 'monthly' && cap > 0 && b.balance > cap;

                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedAssetDetail({ kind: 'bucket', id: b.id })}
                    className={`text-left rounded-2xl border p-4 transition hover:scale-[1.01] ${
                      state.darkMode ? palette.darkBg : palette.bg
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className={`text-[10px] font-bold uppercase ${palette.text}`}>
                        {b.mode === 'sinking' ? 'Sinking Fund' : 'Bulanan'}
                      </span>
                      {isOverbudget && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[9px] font-bold">
                          OVER
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold truncate">{b.name}</p>
                    <p className="text-base sm:text-lg font-extrabold tabular-nums mt-1">
                      {formatIDR(b.balance, state.privacyMode)}
                    </p>
                    <div className="mt-3">
                      <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full ${isOverbudget ? 'bg-rose-500' : palette.badge}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(filterTab === 'all' || filterTab === 'accounts') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Akun Nyata & Deposito</h3>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setAssetCreatorModal('deposito')}
                className="text-xs font-semibold text-teal-600 dark:text-teal-400"
              >
                + Deposito
              </button>
              <button
                type="button"
                onClick={() => setAssetCreatorModal('account')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400"
              >
                + Akun
              </button>
            </div>
          </div>
          {state.accounts.length === 0 ? (
            <div className={`rounded-2xl border p-6 text-center text-xs text-slate-400 ${cardSurface}`}>
              Belum ada akun nyata terdaftar.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {state.accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setSelectedAssetDetail({ kind: 'account', id: acc.id })}
                  className={`text-left rounded-2xl border p-4 transition hover:border-emerald-500 ${cardSurface}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      {acc.type}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-sm font-bold mt-1">{acc.name}</p>
                  <p className="text-lg font-extrabold tabular-nums mt-1">
                    {formatIDR(acc.balance, state.privacyMode)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setAssetCreatorModal('bucket')}
        title="Tambah Kantong / Akun Baru"
        className="fixed bottom-24 lg:bottom-8 right-6 z-30 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center active:scale-95 transition"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}

function HistoryLedgerView({
  state,
  transactionsWithRunning,
  cardSurface,
  onBack,
  setReceiptTx,
  deleteTransaction,
  exportTransactionsCSV
}) {
  const [query, setQuery] = useState('');

  const filtered = transactionsWithRunning.filter((tx) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      (tx.note || '').toLowerCase().includes(q) ||
      (tx.recipientName || '').toLowerCase().includes(q) ||
      tx.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className={`p-2.5 rounded-xl border ${cardSurface}`}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold">Mutasi & Struk Digital</h2>
            <p className="text-xs text-slate-400">Klik transaksi untuk melihat struk & unduh PNG</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportTransactionsCSV}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadMonthlyRecapPNG(
                {
                  totalAssets: state.accounts.reduce((s, a) => s + a.balance, 0),
                  monthlyIncome: 0,
                  monthlyExpense: 0,
                  totalReceivables: 0,
                  unallocatedBalance: 0,
                  buckets: state.buckets
                },
                state.profile.name,
                getCurrentCycleKey()
              )
            }
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${cardSurface}`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Rekap PNG</span>
          </button>
        </div>
      </div>

      <div className={`rounded-2xl border px-3.5 py-2.5 flex items-center gap-2 ${cardSurface}`}>
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari catatan, penerima, atau nomor referensi..."
          className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
        />
      </div>

      <div className={`rounded-3xl border p-4 sm:p-5 space-y-2.5 ${cardSurface}`}>
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">Tidak ada data mutasi yang cocok.</p>
        ) : (
          filtered.map((tx) => {
            const isCredit = tx.type === 'income' || tx.type === 'loan_repay';
            return (
              <div
                key={tx.id}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border ${
                  state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                <button type="button" onClick={() => setReceiptTx(tx)} className="flex-1 text-left min-w-0">
                  <p className="text-xs sm:text-sm font-bold truncate">
                    {tx.recipientName ? `${tx.recipientName} • ${tx.note || 'Transfer'}` : tx.note || tx.type}
                  </p>
                  <p className="text-[11px] text-slate-400">{formatDateTimeWIB(tx.timestamp)}</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium tabular-nums mt-0.5">
                    Saldo Berjalan: {formatIDR(tx.runningBalance, state.privacyMode)}
                  </p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs sm:text-sm font-extrabold tabular-nums ${
                      isCredit ? 'text-emerald-600 dark:text-emerald-400' : ''
                    }`}
                  >
                    {isCredit ? '+' : '-'}
                    {formatIDR(tx.amount, state.privacyMode)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTransaction(tx.id)}
                    className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl"
                    title="Hapus Mutasi"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function PlanAndBillsView({ state, setState, cardSurface, commitTransaction, showToast }) {
  const [folderName, setFolderName] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState(state.rabFolders[0]?.id || '');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemEstStr, setItemEstStr] = useState('');
  const [itemRealStr, setItemRealStr] = useState('');
  const [execAccountId, setExecAccountId] = useState(state.accounts[0]?.id || '');
  const [execBucketId, setExecBucketId] = useState(state.buckets[0]?.id || '');

  const createFolder = (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    const newF = { id: generateId('RAB'), name: folderName.trim(), items: [] };
    setState((prev) => ({ ...prev, rabFolders: [...prev.rabFolders, newF] }));
    setSelectedFolderId(newF.id);
    setFolderName('');
    showToast('Folder RAB baru dibuat');
  };

  const addRabItem = (e) => {
    e.preventDefault();
    const targetId = selectedFolderId || state.rabFolders[0]?.id;
    const est = parseFormattedNumber(itemEstStr);
    const real = parseFormattedNumber(itemRealStr) || est;
    const qty = Math.max(1, Number(itemQty) || 1);
    if (!targetId || !itemName.trim()) return;

    const newItem = {
      id: generateId('ITEM'),
      name: itemName.trim(),
      qty,
      estimated: est,
      realized: real
    };

    setState((prev) => ({
      ...prev,
      rabFolders: prev.rabFolders.map((f) => (f.id === targetId ? { ...f, items: [...f.items, newItem] } : f))
    }));
    setItemName('');
    setItemQty('1');
    setItemEstStr('');
    setItemRealStr('');
    showToast('Item RAB ditambahkan');
  };

  const executeRabItemOneClick = (folderNameStr, item) => {
    const accId = execAccountId || state.accounts[0]?.id || '';
    if (!accId) {
      showToast('Tambahkan akun nyata terlebih dahulu untuk eksekusi 1-klik');
      return;
    }
    const totalPay = (Number(item.realized) || Number(item.estimated) || 0) * (Number(item.qty) || 1);
    commitTransaction({
      type: 'expense',
      amount: totalPay,
      accountId: accId,
      bucketId: execBucketId || '',
      note: `RAB [${folderNameStr}]: ${item.name} (x${item.qty})`,
      timestamp: new Date().toISOString()
    });
    showToast(`Item RAB "${item.name}" dieksekusi ke transaksi & struk siap diunduh`);
  };

  const currentFolder = state.rabFolders.find((f) => f.id === selectedFolderId) || state.rabFolders[0];

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold">Plan & RAB</h2>
        <p className="text-xs text-slate-400">Rencana Anggaran Biaya dinamis, status Hemat/Overbudget & eksekusi 1-klik</p>
      </div>

      <form onSubmit={createFolder} className={`rounded-3xl border p-5 flex flex-col sm:flex-row gap-3 ${cardSurface}`}>
        <input
          type="text"
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
          placeholder="Nama Folder / Proyek RAB baru..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
        >
          + Buat Folder RAB
        </button>
      </form>

      {state.rabFolders.length > 0 && (
        <>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {state.rabFolders.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFolderId(f.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${
                  currentFolder?.id === f.id ? 'bg-emerald-600 text-white' : `${cardSurface} border`
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>

          <form onSubmit={addRabItem} className={`rounded-3xl border p-5 space-y-3.5 ${cardSurface}`}>
            <h3 className="text-sm font-bold">Tambah Item ke "{currentFolder?.name}"</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Nama item RAB"
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              />
              <input
                type="number"
                min={1}
                value={itemQty}
                onChange={(e) => setItemQty(e.target.value)}
                placeholder="Qty"
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
              />
              <input
                type="text"
                inputMode="numeric"
                value={itemEstStr}
                onChange={(e) => setItemEstStr(formatInputNumber(e.target.value))}
                placeholder="Estimasi Satuan (Rp)"
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
              />
              <input
                type="text"
                inputMode="numeric"
                value={itemRealStr}
                onChange={(e) => setItemRealStr(formatInputNumber(e.target.value))}
                placeholder="Realisasi Satuan (Rp)"
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <select
                value={execAccountId}
                onChange={(e) => setExecAccountId(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="">Akun Eksekusi 1-Klik</option>
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({formatIDR(a.balance, state.privacyMode)})
                  </option>
                ))}
              </select>
              <select
                value={execBucketId}
                onChange={(e) => setExecBucketId(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="">Kantong Anggaran (Opsional)</option>
                {state.buckets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({formatIDR(b.balance, state.privacyMode)})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              + Tambah Item RAB
            </button>
          </form>

          <div className={`rounded-3xl border p-5 space-y-3 ${cardSurface}`}>
            {(currentFolder?.items || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Belum ada item dalam folder RAB ini.</p>
            ) : (
              currentFolder.items.map((it) => {
                const totalEst = (Number(it.estimated) || 0) * (Number(it.qty) || 1);
                const totalReal = (Number(it.realized) || 0) * (Number(it.qty) || 1);
                const isOver = totalReal > totalEst;
                const chosenAcc = state.accounts.find((a) => a.id === execAccountId);
                const fundsReady = chosenAcc ? chosenAcc.balance >= totalReal : false;

                return (
                  <div
                    key={it.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border ${
                      state.darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{it.name}</span>
                        <span className="text-xs text-slate-400">x{it.qty}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isOver
                              ? 'bg-rose-500/15 text-rose-500'
                              : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {isOver ? 'Overbudget' : 'Hemat'}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          • Dana: {fundsReady ? 'Siap' : 'Cek Saldo Akun'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        Estimasi: {formatIDR(totalEst, state.privacyMode)} • Realisasi:{' '}
                        <strong>{formatIDR(totalReal, state.privacyMode)}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => executeRabItemOneClick(currentFolder.name, it)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Eksekusi 1-Klik
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SettingsView({
  state,
  setState,
  accounting,
  cardSurface,
  setReconcileModalOpen,
  setAssetCreatorModal,
  showToast
}) {
  const [name, setName] = useState(state.profile.name || '');
  const [salaryStr, setSalaryStr] = useState(formatInputNumber(state.profile.baseSalary || 0));
  const [payday, setPayday] = useState(state.profile.paydayDate || 25);
  const [newPin, setNewPin] = useState(state.profile.pinCode || '');
  const [pinActive, setPinActive] = useState(Boolean(state.profile.pinEnabled));
  const [recoveryCode, setRecoveryCode] = useState(state.profile.recoveryCode || generateRecoveryCode());

  const saveProfileSettings = (e) => {
    e.preventDefault();
    const validPin = pinActive && newPin.length === 6;
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: name.trim(),
        baseSalary: parseFormattedNumber(salaryStr),
        paydayDate: Math.min(31, Math.max(1, Number(payday) || 25)),
        pinEnabled: validPin,
        pinCode: validPin ? newPin : '',
        recoveryCode: validPin ? recoveryCode : ''
      }
    }));
    showToast('Pengaturan profil & keamanan disimpan');
  };

  const exportJSONBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const link = document.createElement('a');
    link.href = dataStr;
    link.download = `EmeraldVault_Backup_${getLocalDateOnly()}.json`;
    link.click();
    showToast('Backup .JSON berhasil diunduh');
  };

  const importJSONBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        setState({ ...INITIAL_EMPTY_STATE, ...parsed, onboarded: true });
        showToast('Data berhasil dipulihkan dari file .JSON');
      } catch {
        showToast('File .JSON tidak valid');
      }
    };
    reader.readAsText(file);
  };

  const resetAllData = () => {
    if (window.confirm('Kosongkan seluruh data EmeraldVault dan kembali ke Blank Slate awal?')) {
      localStorage.removeItem(STORAGE_KEY);
      setState(INITIAL_EMPTY_STATE);
      showToast('Seluruh data dikosongkan');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold">Pengaturan Sistem & Keamanan</h2>
        <p className="text-xs text-slate-400">Kelola profil, siklus gajian, 6-Digit PIN, rekonsiliasi saldo & backup JSON</p>
      </div>

      <div className={`rounded-3xl border p-5 space-y-2 ${cardSurface}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-emerald-500 flex items-center gap-1.5">
            <Scale className="w-4 h-4" />
            <span>Audit Persamaan Virtual Envelope Pool</span>
          </span>
          <span className="text-xs font-bold text-emerald-500">100% IMBANG</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Total Akun Nyata ({formatIDR(accounting.totalAssets, state.privacyMode)}) = Total Kantong (
          {formatIDR(accounting.totalAllocated, state.privacyMode)}) + Saldo Bebas (
          {formatIDR(accounting.unallocatedBalance, state.privacyMode)})
        </p>
      </div>

      <form onSubmit={saveProfileSettings} className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}>
        <h3 className="text-sm font-bold">Profil & Siklus Gajian</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Nama Profil</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Gaji Pokok Bulanan (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              value={salaryStr}
              onChange={(e) => setSalaryStr(formatInputNumber(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Tanggal Gajian (1–31)</label>
            <input
              type="number"
              min={1}
              max={31}
              value={payday}
              onChange={(e) => setPayday(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-emerald-500" />
                <span>6-Digit PIN Lock & Recovery Code</span>
              </p>
              <p className="text-xs text-slate-400">Mengunci aplikasi saat dibuka ulang</p>
            </div>
            <input
              type="checkbox"
              checked={pinActive}
              onChange={(e) => setPinActive(e.target.checked)}
              className="w-5 h-5 accent-emerald-600"
            />
          </div>

          {pinActive && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">PIN 6 Angka</label>
                <input
                  type="password"
                  maxLength={6}
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="6 digit angka"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tracking-widest"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">6-Karakter Recovery Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={recoveryCode}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={() => setRecoveryCode(generateRecoveryCode())}
                    className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
                  >
                    Acak
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
        >
          Simpan Pengaturan
        </button>
      </form>

      <div className={`rounded-3xl border p-5 space-y-3 ${cardSurface}`}>
        <h3 className="text-sm font-bold">Rekonsiliasi, Aset & Data</h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setReconcileModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            Rekonsiliasi Saldo Fisik
          </button>
          <button
            type="button"
            onClick={() => setAssetCreatorModal('account')}
            className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
          >
            + Tambah Akun Nyata
          </button>
          <button
            type="button"
            onClick={() => setAssetCreatorModal('bucket')}
            className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
          >
            + Tambah Kantong
          </button>
          <button
            type="button"
            onClick={exportJSONBackup}
            className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export .JSON</span>
          </button>
          <label className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import .JSON</span>
            <input type="file" accept=".json" onChange={importJSONBackup} className="hidden" />
          </label>
          <button
            type="button"
            onClick={resetAllData}
            className="px-4 py-2.5 rounded-xl bg-rose-600/15 text-rose-500 hover:bg-rose-600 hover:text-white text-xs font-semibold transition"
          >
            Kosongkan Semua Data (Reset)
          </button>
        </div>
      </div>
    </div>
  );
}

function GlobalModals({
  state,
  setState,
  cardSurface,
  txModalOpen,
  setTxModalOpen,
  txDefaultType,
  txPrefillContact,
  commitTransaction,
  paydayModalOpen,
  setPaydayModalOpen,
  receiptTx,
  setReceiptTx,
  notifOpen,
  setNotifOpen,
  urgentAlerts,
  reconcileModalOpen,
  setReconcileModalOpen,
  assetCreatorModal,
  setAssetCreatorModal,
  showToast
}) {
  const [step, setStep] = useState(1);
  const [txType, setTxType] = useState(txDefaultType || 'expense');
  const [amountStr, setAmountStr] = useState('');
  const [adminFeeStr, setAdminFeeStr] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [bucketId, setBucketId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientChannel, setRecipientChannel] = useState('ewallet');
  const [recipientPlatform, setRecipientPlatform] = useState('');
  const [saveContact, setSaveContact] = useState(false);
  const [isTalangan, setIsTalangan] = useState(false);
  const [note, setNote] = useState('');
  const [timestampLocal, setTimestampLocal] = useState(getLocalDateInputValue());
  const [incomeMode, setIncomeMode] = useState('variable');
  const [lastCompletedTx, setLastCompletedTx] = useState(null);

  useEffect(() => {
    if (txModalOpen) {
      setStep(1);
      setTxType(txDefaultType || 'expense');
      setAmountStr('');
      setAdminFeeStr('');
      setAccountId(state.accounts[0]?.id || '');
      setToAccountId(state.accounts[1]?.id || state.accounts[0]?.id || '');
      setBucketId(state.buckets[0]?.id || '');
      setRecipientName(txPrefillContact?.name || '');
      setRecipientChannel(txPrefillContact?.channel || 'ewallet');
      setRecipientPlatform(txPrefillContact?.platform || '');
      setSaveContact(false);
      setIsTalangan(false);
      setNote('');
      setTimestampLocal(getLocalDateInputValue());
      setIncomeMode('variable');
      setLastCompletedTx(null);
    }
  }, [txModalOpen, txDefaultType, txPrefillContact, state.accounts, state.buckets]);

  const currentCycle = getCurrentCycleKey();
  const alreadyAllocatedThisCycle = state.allocatedCycles.includes(currentCycle);
  const [paydayAccountId, setPaydayAccountId] = useState(state.accounts[0]?.id || '');
  const [paydayAmountStr, setPaydayAmountStr] = useState('');

  useEffect(() => {
    if (paydayModalOpen) {
      setPaydayAccountId(state.accounts[0]?.id || '');
      const rulesSum = state.salaryRules.reduce((s, r) => s + (Number(r.amount) || 0), 0);
      const base = Number(state.profile.baseSalary) || rulesSum;
      setPaydayAmountStr(formatInputNumber(base));
    }
  }, [paydayModalOpen, state.accounts, state.profile.baseSalary, state.salaryRules]);

  const [recAccountId, setRecAccountId] = useState(state.accounts[0]?.id || '');
  const [recActualBalStr, setRecActualBalStr] = useState('');
  const [recMode, setRecMode] = useState('untracked_expense');

  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetChannel, setNewAssetChannel] = useState('mbanking');
  const [newAssetBalanceStr, setNewAssetBalanceStr] = useState('');
  const [newAssetMode, setNewAssetMode] = useState('monthly');
  const [newAssetLimitStr, setNewAssetLimitStr] = useState('');
  const [newAssetColor, setNewAssetColor] = useState('emerald');
  const [depRate, setDepRate] = useState('5.5');
  const [depTenor, setDepTenor] = useState('30');
  const [depMaturity, setDepMaturity] = useState(getLocalDateOnly(new Date(Date.now() + 30 * 86400000)));

  const parsedAmount = parseFormattedNumber(amountStr);
  const parsedAdminFee = parseFormattedNumber(adminFeeStr);

  const variableSplitPreview = useMemo(() => {
    if (txType !== 'income' || incomeMode !== 'variable' || parsedAmount <= 0) return null;
    const activeRules = state.variableRules.filter((r) => r.active !== false);
    if (activeRules.length === 0) return null;
    return activeRules.map((r) => {
      const b = state.buckets.find((x) => x.id === r.bucketId);
      return {
        bucketId: r.bucketId,
        bucketName: b?.name || 'Kantong',
        percent: r.percent,
        amount: Math.round(parsedAmount * ((Number(r.percent) || 0) / 100))
      };
    });
  }, [txType, incomeMode, parsedAmount, state.variableRules, state.buckets]);

  const handleConfirmTransaction = () => {
    if (parsedAmount <= 0) return;
    const created = commitTransaction({
      type: txType,
      amount: parsedAmount,
      adminFee: parsedAdminFee,
      accountId,
      toAccountId,
      bucketId,
      recipientName,
      recipientChannel,
      recipientPlatform,
      saveContact,
      isTalangan,
      note,
      timestamp: timestampLocal ? new Date(timestampLocal).toISOString() : new Date().toISOString(),
      splitBreakdown: variableSplitPreview
    });
    setLastCompletedTx(created);
    setStep(3);
  };

  const handleConfirmPayday = (e) => {
    e.preventDefault();
    const salaryAmt = parseFormattedNumber(paydayAmountStr);
    if (!paydayAccountId || salaryAmt <= 0) return;

    const salaryBreakdown = state.salaryRules.map((r) => ({
      bucketId: r.bucketId,
      amount: Number(r.amount) || 0
    }));

    commitTransaction({
      type: 'income',
      amount: salaryAmt,
      accountId: paydayAccountId,
      note: `Gajian Siklus ${currentCycle}`,
      timestamp: new Date().toISOString(),
      splitBreakdown: salaryBreakdown.length > 0 ? salaryBreakdown : null
    });

    setState((prev) => ({
      ...prev,
      allocatedCycles: prev.allocatedCycles.includes(currentCycle)
        ? prev.allocatedCycles
        : [...prev.allocatedCycles, currentCycle]
    }));

    setPaydayModalOpen(false);
    showToast(`Gajian siklus ${currentCycle} berhasil dialokasikan!`);
  };

  const handleSaveReconcile = (e) => {
    e.preventDefault();
    const acc = state.accounts.find((a) => a.id === recAccountId);
    if (!acc) return;
    const actualBal = parseFormattedNumber(recActualBalStr);
    const diff = actualBal - acc.balance;

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => (a.id === acc.id ? { ...a, balance: actualBal } : a)),
      transactions:
        diff !== 0
          ? [
              {
                id: generateId('TRX'),
                timestamp: new Date().toISOString(),
                type: 'reconcile',
                amount: Math.abs(diff),
                delta: diff,
                accountId: acc.id,
                note:
                  recMode === 'untracked_expense' && diff < 0
                    ? `Rekonsiliasi (Pengeluaran Tak Terlacak): ${acc.name}`
                    : `Rekonsiliasi Koreksi Saldo: ${acc.name}`
              },
              ...prev.transactions
            ]
          : prev.transactions
    }));

    setReconcileModalOpen(false);
    setRecActualBalStr('');
    showToast('Rekonsiliasi saldo selesai');
  };

  const handleCreateAsset = (e) => {
    e.preventDefault();
    if (!newAssetName.trim()) return;
    const bal = parseFormattedNumber(newAssetBalanceStr);

    if (assetCreatorModal === 'bucket') {
      const cap = parseFormattedNumber(newAssetLimitStr);
      setState((prev) => ({
        ...prev,
        buckets: [
          ...prev.buckets,
          {
            id: generateId('BKT'),
            name: newAssetName.trim(),
            mode: newAssetMode,
            monthlyLimit: cap,
            targetAmount: cap,
            balance: bal,
            color: newAssetColor
          }
        ]
      }));
      showToast(`Kantong "${newAssetName.trim()}" dibuat`);
    } else if (assetCreatorModal === 'deposito' || assetCreatorModal === 'account') {
      const isDep = assetCreatorModal === 'deposito';
      setState((prev) => ({
        ...prev,
        accounts: [
          ...prev.accounts,
          {
            id: generateId('ACC'),
            name: newAssetName.trim(),
            type: isDep ? 'deposito' : newAssetChannel,
            balance: bal,
            depositoPrincipal: isDep ? bal : 0,
            depositoRate: isDep ? Number(depRate) || 0 : 0,
            depositoTenor: isDep ? Number(depTenor) || 30 : 0,
            depositoMaturity: isDep ? depMaturity : ''
          }
        ]
      }));
      showToast(`${isDep ? 'Deposito' : 'Akun'} "${newAssetName.trim()}" ditambahkan`);
    }

    setNewAssetName('');
    setNewAssetBalanceStr('');
    setNewAssetLimitStr('');
    setAssetCreatorModal(null);
  };

  const getAccountName = (id) => state.accounts.find((a) => a.id === id)?.name || '-';
  const getBucketName = (id) => state.buckets.find((b) => b.id === id)?.name || 'Saldo Bebas (Unallocated)';

  return (
    <>
      {txModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className={`w-full max-w-xl rounded-t-3xl sm:rounded-3xl border p-6 max-h-[92vh] overflow-y-auto custom-scrollbar animate-slide-up ${cardSurface}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-500">
                  Tahap {step} dari 3 • {step === 1 ? 'Input Detail' : step === 2 ? 'Konfirmasi Review' : 'Berhasil'}
                </span>
                <h3 className="text-lg font-bold">Transaksi Digital Banking</h3>
              </div>
              <button type="button" onClick={() => setTxModalOpen(false)} className="p-2 rounded-xl hover:bg-slate-800/30">
                <X className="w-5 h-5" />
              </button>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'expense', label: 'Pengeluaran' },
                    { id: 'income', label: 'Pemasukan' },
                    { id: 'transfer_internal', label: 'Pindah Akun' },
                    { id: 'transfer_external', label: 'Transfer Penerima' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTxType(m.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition ${
                        txType === m.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {txType === 'income' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIncomeMode('salary')}
                      className={`py-2 rounded-xl text-xs font-semibold border ${
                        incomeMode === 'salary'
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-700 text-slate-400'
                      }`}
                    >
                      Gaji Pokok
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncomeMode('variable')}
                      className={`py-2 rounded-xl text-xs font-semibold border ${
                        incomeMode === 'variable'
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-700 text-slate-400'
                      }`}
                    >
                      Variabel (Auto-Split)
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Nominal Transaksi (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amountStr}
                    onChange={(e) => setAmountStr(formatInputNumber(e.target.value))}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xl font-extrabold tabular-nums focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      {txType === 'income' ? 'Akun Masuk Dana' : 'Akun Sumber / Bayar'}
                    </label>
                    <select
                      value={accountId}
                      onChange={(e) => setAccountId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                    >
                      <option value="">Pilih Akun</option>
                      {state.accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({formatIDR(a.balance, state.privacyMode)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {txType === 'transfer_internal' && (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Akun Tujuan Sendiri</label>
                      <select
                        value={toAccountId}
                        onChange={(e) => setToAccountId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                      >
                        <option value="">Pilih Akun Tujuan</option>
                        {state.accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {(txType === 'expense' || txType === 'transfer_external') && (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Kantong Anggaran Dipotong</label>
                      <select
                        value={bucketId}
                        onChange={(e) => setBucketId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                      >
                        <option value="">Saldo Bebas (Unallocated)</option>
                        {state.buckets.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({formatIDR(b.balance, state.privacyMode)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {txType === 'transfer_external' && (
                  <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Detail Penerima (Tanpa Nomor Rekening)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Kanal Tujuan Penerima</label>
                        <select
                          value={recipientChannel}
                          onChange={(e) => setRecipientChannel(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs"
                        >
                          <option value="ewallet">E-Wallet</option>
                          <option value="mbanking">M-Banking</option>
                          <option value="digital">Digital Banking</option>
                          <option value="cash">Cash / Tunai</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Nama Platform (Opsional)</label>
                        <input
                          type="text"
                          value={recipientPlatform}
                          onChange={(e) => setRecipientPlatform(e.target.value)}
                          placeholder="Nama aplikasi / bank tujuan"
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Atas Nama Penerima</label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Nama penerima"
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveContact}
                        onChange={(e) => setSaveContact(e.target.checked)}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <span>Simpan ke Kontak Favorit</span>
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(txType === 'transfer_internal' || txType === 'transfer_external') && (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Biaya Admin (Rp)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={adminFeeStr}
                        onChange={(e) => setAdminFeeStr(formatInputNumber(e.target.value))}
                        placeholder="0"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Tanggal & Jam</label>
                    <input
                      type="datetime-local"
                      value={timestampLocal}
                      onChange={(e) => setTimestampLocal(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Catatan</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Keterangan transaksi..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                  />
                </div>

                {(txType === 'expense' || txType === 'transfer_external') && (
                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isTalangan}
                      onChange={(e) => setIsTalangan(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600"
                    />
                    <span>Tandai sebagai Dana Talangan (Piutang Teman — 0% bunga, aman dari rasio harian)</span>
                  </label>
                )}

                {variableSplitPreview && variableSplitPreview.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5 text-xs">
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">Live Auto-Split Preview:</p>
                    {variableSplitPreview.map((sp) => (
                      <div key={sp.bucketId} className="flex justify-between tabular-nums">
                        <span>
                          {sp.bucketName} ({sp.percent}%)
                        </span>
                        <span className="font-bold">{formatIDR(sp.amount, state.privacyMode)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={parsedAmount <= 0}
                  onClick={() => setStep(2)}
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-sm transition"
                >
                  Lanjut ke Konfirmasi Review →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nominal Utama</span>
                    <span className="font-extrabold tabular-nums">{formatIDR(parsedAmount, state.privacyMode)}</span>
                  </div>
                  {parsedAdminFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Biaya Admin</span>
                      <span className="font-semibold tabular-nums">{formatIDR(parsedAdminFee, state.privacyMode)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">Akun</span>
                    <span className="font-semibold">{getAccountName(accountId)}</span>
                  </div>
                  {txType === 'transfer_internal' && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Akun Tujuan</span>
                      <span className="font-semibold">{getAccountName(toAccountId)}</span>
                    </div>
                  )}
                  {txType === 'transfer_external' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Penerima</span>
                        <span className="font-semibold">{recipientName || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Kanal Tujuan</span>
                        <span className="font-semibold uppercase">
                          {recipientChannel} {recipientPlatform ? `(${recipientPlatform})` : ''}
                        </span>
                      </div>
                    </>
                  )}
                  {(txType === 'expense' || txType === 'transfer_external') && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Kantong Anggaran</span>
                      <span className="font-semibold">{getBucketName(bucketId)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">Catatan</span>
                    <span className="font-semibold">{note || '-'}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-sm font-semibold"
                  >
                    Kembali Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmTransaction}
                    className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
                  >
                    Konfirmasi & Eksekusi
                  </button>
                </div>
              </div>
            )}

            {step === 3 && lastCompletedTx && (
              <div className="text-center space-y-4 py-2">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <h4 className="text-lg font-extrabold">Transaksi Berhasil Diproses</h4>
                  <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                    {formatIDR(lastCompletedTx.amount, state.privacyMode)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{formatDateTimeWIB(lastCompletedTx.timestamp)}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadTransactionReceiptPNG(
                        lastCompletedTx,
                        getAccountName(lastCompletedTx.accountId),
                        getBucketName(lastCompletedTx.bucketId),
                        getAccountName(lastCompletedTx.toAccountId)
                      )
                    }
                    className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Struk (PNG)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxModalOpen(false)}
                    className="px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {paydayModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmPayday}
            className={`w-full max-w-md rounded-3xl border p-6 space-y-4 animate-slide-up ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Konfirmasi Alokasi Gajian ({currentCycle})</h3>
              <button type="button" onClick={() => setPaydayModalOpen(false)} className="p-1.5 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {alreadyAllocatedThisCycle && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Siklus bulan {currentCycle} sudah pernah dialokasikan sebelumnya. Pastikan tidak terjadi input ganda!
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">Nominal Gaji Diterima (Rp)</label>
              <input
                type="text"
                required
                inputMode="numeric"
                value={paydayAmountStr}
                onChange={(e) => setPaydayAmountStr(formatInputNumber(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-base font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Akun Masuk Gaji</label>
              <select
                required
                value={paydayAccountId}
                onChange={(e) => setPaydayAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <option value="">Pilih Akun</option>
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 space-y-1.5 text-xs">
              <p className="font-bold text-slate-500">Aturan Alih Dana Gaji Aktif:</p>
              {state.salaryRules.length === 0 ? (
                <p className="text-slate-400">Seluruh gaji masuk ke saldo akun & dana bebas.</p>
              ) : (
                state.salaryRules.map((r) => {
                  const b = state.buckets.find((x) => x.id === r.bucketId);
                  return (
                    <div key={r.id} className="flex justify-between tabular-nums">
                      <span>{b?.name || 'Kantong'}</span>
                      <span className="font-bold text-emerald-500">{formatIDR(r.amount, state.privacyMode)}</span>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
            >
              Eksekusi Gajian Tiba
            </button>
          </form>
        </div>
      )}

      {receiptTx && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl border p-6 space-y-4 animate-slide-up ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-bold">Struk Digital EmeraldVault</h3>
              </div>
              <button type="button" onClick={() => setReceiptTx(null)} className="p-1.5 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700 space-y-2.5 text-xs sm:text-sm">
              <div className="text-center pb-2 border-b border-slate-200 dark:border-slate-800">
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatIDR(receiptTx.amount, state.privacyMode)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTimeWIB(receiptTx.timestamp)}</p>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">No. Referensi</span>
                <span className="font-mono text-xs">{receiptTx.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Akun</span>
                <span className="font-semibold">{getAccountName(receiptTx.accountId)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Kantong</span>
                <span className="font-semibold">{getBucketName(receiptTx.bucketId)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Catatan</span>
                <span className="font-semibold">{receiptTx.note || '-'}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                downloadTransactionReceiptPNG(
                  receiptTx,
                  getAccountName(receiptTx.accountId),
                  getBucketName(receiptTx.bucketId),
                  getAccountName(receiptTx.toAccountId)
                )
              }
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Struk (PNG)</span>
            </button>
          </div>
        </div>
      )}

      {notifOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl border p-6 space-y-4 animate-slide-up ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Notifikasi Jatuh Tempo (H-3 / Hari Ini)</h3>
              <button type="button" onClick={() => setNotifOpen(false)} className="p-1.5 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            {urgentAlerts.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Tidak ada tagihan atau piutang mendekati jatuh tempo.
              </p>
            ) : (
              <div className="space-y-2.5">
                {urgentAlerts.map((al) => (
                  <div
                    key={al.id}
                    className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold">{al.title}</p>
                      <p className="text-slate-400">Jatuh tempo: {formatShortDate(al.dueDate)}</p>
                    </div>
                    <span className="font-extrabold tabular-nums">{formatIDR(al.amount, state.privacyMode)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {reconcileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReconcile}
            className={`w-full max-w-md rounded-3xl border p-6 space-y-4 animate-slide-up ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Rekonsiliasi Saldo Fisik</h3>
              <button type="button" onClick={() => setReconcileModalOpen(false)} className="p-1.5 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Pilih Akun</label>
              <select
                value={recAccountId}
                onChange={(e) => setRecAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({formatIDR(a.balance, state.privacyMode)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Saldo Aktual Terhitung (Rp)</label>
              <input
                type="text"
                required
                inputMode="numeric"
                value={recActualBalStr}
                onChange={(e) => setRecActualBalStr(formatInputNumber(e.target.value))}
                placeholder="0"
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Kategori Selisih</label>
              <select
                value={recMode}
                onChange={(e) => setRecMode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <option value="untracked_expense">Pengeluaran Tak Terlacak</option>
                <option value="pure_correction">Koreksi Murni</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
            >
              Terapkan Penyesuaian Saldo
            </button>
          </form>
        </div>
      )}

      {assetCreatorModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAsset}
            className={`w-full max-w-md rounded-3xl border p-6 space-y-4 animate-slide-up ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                {assetCreatorModal === 'bucket'
                  ? 'Buat Kantong Anggaran Baru'
                  : assetCreatorModal === 'deposito'
                  ? 'Buat Deposito Berjangka Baru'
                  : 'Tambah Akun Nyata Baru'}
              </h3>
              <button type="button" onClick={() => setAssetCreatorModal(null)} className="p-1.5 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Nama</label>
              <input
                type="text"
                required
                value={newAssetName}
                onChange={(e) => setNewAssetName(e.target.value)}
                placeholder={assetCreatorModal === 'bucket' ? 'Nama pos kantong' : 'Nama akun / deposito'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>

            {assetCreatorModal === 'account' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Jenis Kanal</label>
                <select
                  value={newAssetChannel}
                  onChange={(e) => setNewAssetChannel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                >
                  {CHANNEL_TYPES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {assetCreatorModal === 'bucket' && (
              <>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mode Kantong</label>
                  <select
                    value={newAssetMode}
                    onChange={(e) => setNewAssetMode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                  >
                    <option value="monthly">Bulanan Rutin</option>
                    <option value="sinking">Sinking Fund / Akumulasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    {newAssetMode === 'monthly' ? 'Plafon Bulanan (Rp)' : 'Target Akumulasi (Rp)'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newAssetLimitStr}
                    onChange={(e) => setNewAssetLimitStr(formatInputNumber(e.target.value))}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Warna Kartu Pastel</label>
                  <div className="flex gap-2">
                    {PASTEL_COLORS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setNewAssetColor(p.id)}
                        className={`w-7 h-7 rounded-full ${p.badge} ${
                          newAssetColor === p.id ? 'ring-2 ring-offset-2 ring-emerald-500' : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {assetCreatorModal === 'deposito' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Bunga p.a. (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={depRate}
                    onChange={(e) => setDepRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tenor (Hari)</label>
                  <input
                    type="number"
                    value={depTenor}
                    onChange={(e) => setDepTenor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Jatuh Tempo</label>
                  <input
                    type="date"
                    value={depMaturity}
                    onChange={(e) => setDepMaturity(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {assetCreatorModal === 'bucket' ? 'Alokasi Saldo Awal (Rp)' : 'Nominal Pokok / Saldo Awal (Rp)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={newAssetBalanceStr}
                onChange={(e) => setNewAssetBalanceStr(formatInputNumber(e.target.value))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm tabular-nums"
              />
            </div>

            {assetCreatorModal === 'deposito' && (
              <div className="p-3 rounded-xl bg-emerald-500/10 text-xs flex justify-between">
                <span>Estimasi Bunga Bersih (pajak 20%):</span>
                <strong className="text-emerald-500 tabular-nums">
                  {formatIDR(calculateNetDepositoInterest(parseFormattedNumber(newAssetBalanceStr), depRate, depTenor))}
                </strong>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
            >
              Simpan
            </button>
          </form>
        </div>
      )}
    </>
  );
}
