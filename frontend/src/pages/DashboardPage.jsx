
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Store,
    Users,
    TrendingUp,
    Wallet,
    Plus,
    Search,
    LogOut,
    ArrowUpRight,
    ArrowDownLeft,
    Trash2,
    Pencil,
    Printer,
    Download,
    X,
    Phone,
    FileText,
    Loader2,
    AlertCircle,
    MessageSquare,
} from "lucide-react";
import "./DashboardPage.css";

const API_BASE = (
    import.meta.env.VITE_API_URL ||
    "https://khata-app-backend-jhvnd8s0h-muhib-alam-khan1.vercel.app"
).replace(/\/+$/, "");

const API_PREFIX = `${API_BASE}/api`;

export default function DashboardPage() {
    const navigate = useNavigate();

    const token = localStorage.getItem("khata_token");

    const shopUser = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("khata_user") || "{}");
        } catch {
            return {};
        }
    }, []);

    const authHeaders = useMemo(
        () => ({
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }),
        [token]
    );

    const [customers, setCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [ledgerLoading, setLedgerLoading] = useState(false);
    const [error, setError] = useState("");

    // Ledger filters
    const [txTypeFilter, setTxTypeFilter] = useState("all");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [noteSearch, setNoteSearch] = useState("");

    // Add Customer modal
    const [showAddCustomer, setShowAddCustomer] = useState(false);
    const [customerForm, setCustomerForm] = useState({
        name: "",
        phone: "",
    });
    const [savingCustomer, setSavingCustomer] = useState(false);

    // Edit Customer modal
    const [showEditCustomer, setShowEditCustomer] = useState(false);
    const [editCustomerForm, setEditCustomerForm] = useState({
        name: "",
        phone: "",
    });
    const [savingEditCustomer, setSavingEditCustomer] = useState(false);

    // Add Transaction modal
    const [showTxModal, setShowTxModal] = useState(false);
    const [txForm, setTxForm] = useState({
        type: "credit",
        amount: "",
        note: "",
        date: new Date().toISOString().split("T")[0],
    });
    const [savingTx, setSavingTx] = useState(false);

    // Edit Transaction modal
    const [txToEdit, setTxToEdit] = useState(null);
    const [editTxForm, setEditTxForm] = useState({
        type: "credit",
        amount: "",
        note: "",
        date: "",
    });
    const [savingEditTx, setSavingEditTx] = useState(false);

    // Delete Transaction confirmation modal
    const [txToDelete, setTxToDelete] = useState(null);
    const [deletingTx, setDeletingTx] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("khata_token");
        localStorage.removeItem("khata_user");
        navigate("/login", { replace: true });
    };

    // Fetch all customers
    const fetchCustomers = async (keepSelectedId = null) => {
        setLoading(true);
        setError("");

        try {
            const res = await axios.get(
                `${API_PREFIX}/customers`,
                authHeaders
            );

            const list = Array.isArray(res.data)
                ? res.data
                : res.data.customers || [];

            setCustomers(list);

            if (list.length > 0) {
                const target =
                    list.find(
                        (c) =>
                            c._id ===
                            (keepSelectedId || selectedCustomer?._id)
                    ) || list[0];

                setSelectedCustomer(target);
                await fetchLedger(target._id);
            } else {
                setSelectedCustomer(null);
                setTransactions([]);
            }
        } catch (err) {
            if (err.response?.status === 401) {
                handleLogout();
                return;
            }

            setError(
                err.response?.data?.message ||
                "Failed to load customers."
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch selected customer's ledger
    const fetchLedger = async (customerId) => {
        if (!customerId) return;

        setLedgerLoading(true);

        try {
            const res = await axios.get(
                `${API_PREFIX}/transactions/customer/${customerId}`,
                authHeaders
            );

            if (res.data?.customer) {
                setSelectedCustomer(res.data.customer);
            }

            setTransactions(res.data?.transactions || []);
        } catch (err) {
            if (err.response?.status === 401) {
                handleLogout();
                return;
            }

            setError(
                err.response?.data?.message ||
                "Failed to load ledger."
            );
        } finally {
            setLedgerLoading(false);
        }
    };

    // Initial loading
    useEffect(() => {
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        fetchCustomers();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Create customer
    const handleCreateCustomer = async (e) => {
        e.preventDefault();

        setSavingCustomer(true);
        setError("");

        try {
            const res = await axios.post(
                `${API_PREFIX}/customers`,
                {
                    name: customerForm.name.trim(),
                    phone: customerForm.phone.trim(),
                },
                authHeaders
            );

            const created = res.data.customer || res.data;

            setCustomerForm({
                name: "",
                phone: "",
            });

            setShowAddCustomer(false);

            await fetchCustomers(created?._id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add customer."
            );
        } finally {
            setSavingCustomer(false);
        }
    };

    // Open edit customer modal
    const openEditCustomerModal = () => {
        if (!selectedCustomer) return;

        setEditCustomerForm({
            name: selectedCustomer.name || "",
            phone: selectedCustomer.phone || "",
        });

        setShowEditCustomer(true);
    };

    // Update customer
    const handleUpdateCustomer = async (e) => {
        e.preventDefault();

        if (!selectedCustomer?._id) return;

        setSavingEditCustomer(true);
        setError("");

        try {
            const res = await axios.put(
                `${API_PREFIX}/customers/${selectedCustomer._id}`,
                {
                    name: editCustomerForm.name.trim(),
                    phone: editCustomerForm.phone.trim(),
                },
                authHeaders
            );

            const updated = res.data.customer || res.data;

            setCustomers((prev) =>
                prev.map((c) =>
                    c._id === updated?._id ? updated : c
                )
            );

            setSelectedCustomer(updated);
            setShowEditCustomer(false);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update customer."
            );
        } finally {
            setSavingEditCustomer(false);
        }
    };

    // Create transaction
    const handleCreateTransaction = async (e) => {
        e.preventDefault();

        if (!selectedCustomer?._id) return;

        setSavingTx(true);
        setError("");

        try {
            const res = await axios.post(
                `${API_PREFIX}/transactions`,
                {
                    customerId: selectedCustomer._id,
                    type: txForm.type,
                    amount: Number(txForm.amount),
                    note: txForm.note.trim(),
                    date: txForm.date,
                },
                authHeaders
            );

            const updatedCust = res.data.customer;

            if (updatedCust) {
                setCustomers((prev) =>
                    prev.map((c) =>
                        c._id === updatedCust._id
                            ? updatedCust
                            : c
                    )
                );
            }

            setTxForm({
                type: "credit",
                amount: "",
                note: "",
                date: new Date().toISOString().split("T")[0],
            });

            setShowTxModal(false);

            await fetchLedger(selectedCustomer._id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to save transaction."
            );
        } finally {
            setSavingTx(false);
        }
    };

    // Open edit transaction modal
    const openEditTxModal = (tx) => {
        setTxToEdit(tx);

        setEditTxForm({
            type: tx.type || "credit",
            amount: String(tx.amount ?? ""),
            note: tx.note || "",
            date: tx.date
                ? new Date(tx.date).toISOString().split("T")[0]
                : "",
        });
    };

    // Update transaction
    const handleUpdateTransaction = async (e) => {
        e.preventDefault();

        if (!selectedCustomer?._id || !txToEdit?._id) return;

        setSavingEditTx(true);
        setError("");

        try {
            const res = await axios.put(
                `${API_PREFIX}/transactions/${txToEdit._id}`,
                {
                    type: editTxForm.type,
                    amount: Number(editTxForm.amount),
                    note: editTxForm.note.trim(),
                    date: editTxForm.date,
                },
                authHeaders
            );

            const updatedCust = res.data.customer;

            if (updatedCust) {
                setCustomers((prev) =>
                    prev.map((c) =>
                        c._id === updatedCust._id
                            ? updatedCust
                            : c
                    )
                );
            }

            setTxToEdit(null);

            await fetchLedger(selectedCustomer._id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update transaction."
            );
        } finally {
            setSavingEditTx(false);
        }
    };

    // Open delete transaction modal
    const openDeleteTxModal = (tx) => {
        setTxToDelete(tx);
    };

    // Delete transaction
    const confirmDeleteTransaction = async () => {
        if (!selectedCustomer?._id || !txToDelete?._id) return;

        setDeletingTx(true);
        setError("");

        try {
            const res = await axios.delete(
                `${API_PREFIX}/transactions/${txToDelete._id}`,
                authHeaders
            );

            const updatedCust = res.data.customer;

            if (updatedCust) {
                setCustomers((prev) =>
                    prev.map((c) =>
                        c._id === updatedCust._id
                            ? updatedCust
                            : c
                    )
                );
            }

            setTxToDelete(null);

            await fetchLedger(selectedCustomer._id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete transaction."
            );
        } finally {
            setDeletingTx(false);
        }
    };

    // Delete customer
    const handleDeleteCustomer = async () => {
        if (!selectedCustomer?._id) return;

        if (Number(selectedCustomer.balance || 0) !== 0) {
            setError(
                "Only customers with 0 balance can be deleted."
            );
            return;
        }

        setError("");

        try {
            await axios.delete(
                `${API_PREFIX}/customers/${selectedCustomer._id}`,
                authHeaders
            );

            setShowEditCustomer(false);

            await fetchCustomers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete customer."
            );
        }
    };

    // Filter transactions
    const filteredTransactions = useMemo(() => {
        return transactions.filter((tx) => {
            if (
                txTypeFilter !== "all" &&
                tx.type !== txTypeFilter
            ) {
                return false;
            }

            if (noteSearch.trim()) {
                const q = noteSearch.trim().toLowerCase();

                if (
                    !(tx.note || "")
                        .toLowerCase()
                        .includes(q)
                ) {
                    return false;
                }
            }

            if (fromDate || toDate) {
                const rawDate = tx.date || tx.createdAt;
                const txDate = new Date(rawDate);

                if (Number.isNaN(txDate.getTime())) return true;

                if (fromDate) {
                    const start = new Date(
                        `${fromDate}T00:00:00`
                    );

                    if (txDate < start) return false;
                }

                if (toDate) {
                    const end = new Date(
                        `${toDate}T23:59:59.999`
                    );

                    if (txDate > end) return false;
                }
            }

            return true;
        });
    }, [
        transactions,
        txTypeFilter,
        noteSearch,
        fromDate,
        toDate,
    ]);

    // Format WhatsApp phone
    const formatWhatsAppPhone = (phone = "") => {
        const digits = phone.replace(/\D/g, "");

        if (!digits) return "";

        if (digits.startsWith("92")) return digits;

        if (digits.startsWith("0")) {
            return `92${digits.slice(1)}`;
        }

        return digits;
    };

    // Send WhatsApp reminder
    const handleSendReminder = (customer) => {
        if (!customer) return;

        const balance = Number(customer.balance || 0);
        const formattedBalance = balance.toLocaleString();
        const shopName = shopUser?.shopName || "Udhar Khata";

        const message =
            `السلام علیکم ${customer.name}،\n` +
            `${shopName} کی جانب سے یاد دہانی:\n` +
            `آپ کا موجودہ بیلنس / بقایا: ${formattedBalance}\n` +
            `براہ کرم وقت پر ادائیگی کا انتظام فرمائیں۔`;

        const phone = formatWhatsAppPhone(customer.phone);

        const url = phone
            ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
            : `https://wa.me/?text=${encodeURIComponent(message)}`;

        window.open(url, "_blank", "noopener,noreferrer");
    };

    // Print ledger
    const handlePrintLedger = () => {
        if (!selectedCustomer) return;

        window.print();
    };

    // Export CSV
    const handleExportCsv = () => {
        if (
            !selectedCustomer ||
            filteredTransactions.length === 0
        ) {
            return;
        }

        const headers = [
            "Date",
            "Type",
            "Note",
            "Amount",
        ];

        const rows = filteredTransactions.map((tx) => [
            tx.date
                ? new Date(tx.date).toLocaleDateString()
                : "",
            tx.type,
            `"${String(tx.note || "").replace(/"/g, '""')}"`,
            Number(tx.amount || 0),
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map((r) => r.join(",")),
        ].join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            {
                type: "text/csv;charset=utf-8;",
            }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        const safeName = selectedCustomer.name
            .toLowerCase()
            .replace(/\s+/g, "-");

        link.href = url;
        link.setAttribute(
            "download",
            `${safeName}-khata.csv`
        );

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    // Filter customers
    const filteredCustomers = useMemo(() => {
        const q = search.trim().toLowerCase();

        if (!q) return customers;

        return customers.filter(
            (c) =>
                c.name?.toLowerCase().includes(q) ||
                c.phone?.toLowerCase().includes(q)
        );
    }, [customers, search]);

    // Dashboard statistics
    const stats = useMemo(() => {
        const totalCustomers = customers.length;

        const totalReceivable = customers.reduce(
            (sum, c) =>
                sum +
                (Number(c.balance) > 0
                    ? Number(c.balance)
                    : 0),
            0
        );

        const totalCreditShown = filteredTransactions
            .filter((t) => t.type === "credit")
            .reduce(
                (sum, t) => sum + Number(t.amount || 0),
                0
            );

        const totalPaymentShown = filteredTransactions
            .filter((t) => t.type === "payment")
            .reduce(
                (sum, t) => sum + Number(t.amount || 0),
                0
            );

        return {
            totalCustomers,
            totalReceivable,
            totalCreditShown,
            totalPaymentShown,
        };
    }, [customers, filteredTransactions]);

    return (
        <div className="dash-shell">
            {/* Top Navbar */}
            <header className="dash-topbar">
                <div className="dash-brand">
                    <div className="dash-brand-badge">
                        <Store size={22} />
                    </div>

                    <div>
                        <h1>Udhar Khata</h1>
                        <span>
                            {shopUser?.shopName || "Shop Ledger"}
                        </span>
                    </div>
                </div>

                <div className="dash-actions">
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => setShowAddCustomer(true)}
                    >
                        <Plus size={18} />
                        <span>Add Customer / نیا گاہک</span>
                    </button>

                    <button
                        type="button"
                        className="btn-ghost"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Logout / لاگ آؤٹ</span>
                    </button>
                </div>
            </header>

            {error && (
                <div className="dash-alert">
                    <AlertCircle size={18} />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Stats Row */}
            <section className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Users size={22} />
                    </div>

                    <div>
                        <span className="stat-label">
                            Total Customers / کل گاہک
                        </span>

                        <strong className="stat-value">
                            {stats.totalCustomers}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon amber">
                        <Wallet size={22} />
                    </div>

                    <div>
                        <span className="stat-label">
                            Total Receivable / کل بقایا
                        </span>

                        <strong className="stat-value">
                            {stats.totalReceivable.toLocaleString()}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon red">
                        <ArrowUpRight size={22} />
                    </div>

                    <div>
                        <span className="stat-label">
                            Ledger Credit / کھاتہ ادھار
                        </span>

                        <strong className="stat-value">
                            {stats.totalCreditShown.toLocaleString()}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <ArrowDownLeft size={22} />
                    </div>

                    <div>
                        <span className="stat-label">
                            Ledger Payments / کھاتہ وصولیاں
                        </span>

                        <strong className="stat-value">
                            {stats.totalPaymentShown.toLocaleString()}
                        </strong>
                    </div>
                </div>
            </section>

            {/* Main Split Workspace */}
            <main className="dash-workspace">
                {/* Left: Customers List */}
                <aside className="customers-panel">
                    <div className="panel-head">
                        <h2>Customers / ګاہک</h2>

                        <div className="search-box">
                            <Search size={16} />

                            <input
                                type="text"
                                placeholder="Search name or phone / تلاش کریں..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="center-state">
                            <Loader2
                                className="spin"
                                size={24}
                            />
                            <span>Loading customers...</span>
                        </div>
                    ) : filteredCustomers.length === 0 ? (
                        <div className="empty-state">
                            <p>No customers found.</p>

                            <button
                                type="button"
                                className="btn-outline"
                                onClick={() =>
                                    setShowAddCustomer(true)
                                }
                            >
                                Add first customer
                            </button>
                        </div>
                    ) : (
                        <ul className="customer-list">
                            {filteredCustomers.map((customer) => {
                                const active =
                                    selectedCustomer?._id === customer._id;

                                const balance = Number(
                                    customer.balance || 0
                                );

                                return (
                                    <li key={customer._id}>
                                        <button
                                            type="button"
                                            className={`customer-row ${active ? "active" : ""}`}
                                            onClick={() => {
                                                setSelectedCustomer(customer);
                                                fetchLedger(customer._id);
                                            }}
                                        >
                                            <div className="customer-meta">
                                                <strong>
                                                    {customer.name}
                                                </strong>

                                                <span>
                                                    {customer.phone || "No phone"}
                                                </span>
                                            </div>

                                            <span
                                                className={`balance-pill ${balance > 0
                                                    ? "due"
                                                    : balance < 0
                                                        ? "advance"
                                                        : "settled"
                                                    }`}
                                            >
                                                {balance.toLocaleString()}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </aside>

                {/* Right: Customer Ledger */}
                <section className="ledger-panel">
                    {!selectedCustomer ? (
                        <div className="center-state">
                            <TrendingUp size={32} />

                            <p>
                                Select or add a customer to view their khata.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="ledger-header">
                                <div>
                                    <h2>
                                        {selectedCustomer.name}
                                    </h2>

                                    <p className="ledger-sub">
                                        <Phone size={14} />

                                        <span>
                                            {selectedCustomer.phone || "No phone"}
                                        </span>

                                        <span>•</span>

                                        <span>
                                            Balance / بیلنس:{" "}
                                            <strong
                                                className={
                                                    Number(selectedCustomer.balance) > 0
                                                        ? "text-due"
                                                        : "text-ok"
                                                }
                                            >
                                                {Number(
                                                    selectedCustomer.balance || 0
                                                ).toLocaleString()}
                                            </strong>
                                        </span>
                                    </p>
                                </div>

                                <div className="ledger-btns">
                                    <button
                                        type="button"
                                        className="btn-credit"
                                        onClick={() => {
                                            setTxForm((prev) => ({
                                                ...prev,
                                                type: "credit",
                                            }));

                                            setShowTxModal(true);
                                        }}
                                    >
                                        <ArrowUpRight size={17} />
                                        <span>Give Udhar</span>
                                    </button>

                                    <button
                                        type="button"
                                        className="btn-payment"
                                        onClick={() => {
                                            setTxForm((prev) => ({
                                                ...prev,
                                                type: "payment",
                                            }));

                                            setShowTxModal(true);
                                        }}
                                    >
                                        <ArrowDownLeft size={17} />
                                        <span>Receive Payment</span>
                                    </button>

                                    <button
                                        type="button"
                                        className="btn-outline"
                                        onClick={() =>
                                            handleSendReminder(selectedCustomer)
                                        }
                                    >
                                        <MessageSquare size={17} />
                                        <span>Reminder / یاد دہانی</span>
                                    </button>

                                    <button
                                        type="button"
                                        className="btn-outline"
                                        onClick={handleExportCsv}
                                        disabled={
                                            filteredTransactions.length === 0
                                        }
                                    >
                                        <Download size={17} />
                                        <span>CSV</span>
                                    </button>

                                    <button
                                        type="button"
                                        className="btn-ghost"
                                        onClick={handlePrintLedger}
                                    >
                                        <Printer size={17} />
                                        <span>Print</span>
                                    </button>

                                    <button
                                        type="button"
                                        className="btn-ghost"
                                        onClick={openEditCustomerModal}
                                    >
                                        <Pencil size={17} />
                                        <span>Edit / ترمیم</span>
                                    </button>
                                </div>
                            </div>

                            {/* Ledger Filters */}
                            <div className="ledger-filters">
                                <select
                                    value={txTypeFilter}
                                    onChange={(e) =>
                                        setTxTypeFilter(e.target.value)
                                    }
                                >
                                    <option value="all">All / سب</option>
                                    <option value="credit">
                                        Credit / ادھار
                                    </option>
                                    <option value="payment">
                                        Payment / وصولی
                                    </option>
                                </select>

                                <input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) =>
                                        setFromDate(e.target.value)
                                    }
                                    title="From Date"
                                />

                                <input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) =>
                                        setToDate(e.target.value)
                                    }
                                    title="To Date"
                                />

                                <input
                                    type="text"
                                    placeholder="Search note / نوٹ تلاش کریں..."
                                    value={noteSearch}
                                    onChange={(e) =>
                                        setNoteSearch(e.target.value)
                                    }
                                />

                                <button
                                    type="button"
                                    className="btn-ghost"
                                    onClick={() => {
                                        setTxTypeFilter("all");
                                        setFromDate("");
                                        setToDate("");
                                        setNoteSearch("");
                                    }}
                                >
                                    Reset / ری سیٹ
                                </button>
                            </div>

                            {ledgerLoading ? (
                                <div className="center-state">
                                    <Loader2
                                        className="spin"
                                        size={24}
                                    />
                                    <span>Loading ledger...</span>
                                </div>
                            ) : filteredTransactions.length === 0 ? (
                                <div className="empty-state">
                                    <FileText size={28} />

                                    <p>
                                        No transactions match the current filter.
                                    </p>
                                </div>
                            ) : (
                                <div className="table-wrap">
                                    <table className="ledger-table">
                                        <thead>
                                            <tr>
                                                <th>Date / تاریخ</th>
                                                <th>Type / قسم</th>
                                                <th>Note / نوٹ</th>
                                                <th className="num">
                                                    Amount / رقم
                                                </th>
                                                <th className="num">
                                                    Action / کارروائی
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredTransactions.map((tx) => (
                                                <tr key={tx._id}>
                                                    <td>
                                                        {tx.date
                                                            ? new Date(
                                                                tx.date
                                                            ).toLocaleDateString()
                                                            : "-"}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`tx-badge ${tx.type}`}
                                                        >
                                                            {tx.type === "credit"
                                                                ? "Credit / ادھار"
                                                                : "Payment / وصولی"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        {tx.note || "-"}
                                                    </td>

                                                    <td className="num font-semi">
                                                        {Number(
                                                            tx.amount
                                                        ).toLocaleString()}
                                                    </td>

                                                    <td className="num">
                                                        <button
                                                            type="button"
                                                            className="icon-btn"
                                                            title="Edit transaction / ترمیم"
                                                            onClick={() =>
                                                                openEditTxModal(tx)
                                                            }
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="icon-danger"
                                                            title="Delete transaction"
                                                            onClick={() =>
                                                                openDeleteTxModal(tx)
                                                            }
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </main>

            {/* Add Customer Modal */}
            {showAddCustomer && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowAddCustomer(false)}
                >
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-head">
                            <h3>Add Customer / نیا گاہک</h3>

                            <button
                                type="button"
                                onClick={() => setShowAddCustomer(false)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateCustomer}
                            className="modal-form"
                        >
                            <label>
                                Customer Name / نام

                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Ahmad Khan"
                                    value={customerForm.name}
                                    onChange={(e) =>
                                        setCustomerForm((p) => ({
                                            ...p,
                                            name: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <label>
                                Phone Number / فون

                                <input
                                    type="text"
                                    placeholder="e.g. 03001234567"
                                    value={customerForm.phone}
                                    onChange={(e) =>
                                        setCustomerForm((p) => ({
                                            ...p,
                                            phone: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-ghost"
                                    onClick={() =>
                                        setShowAddCustomer(false)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={savingCustomer}
                                >
                                    {savingCustomer
                                        ? "Saving..."
                                        : "Save Customer"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Customer Modal */}
            {showEditCustomer && selectedCustomer && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowEditCustomer(false)}
                >
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-head">
                            <h3>Edit Customer / ترمیم</h3>

                            <button
                                type="button"
                                onClick={() => setShowEditCustomer(false)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleUpdateCustomer}
                            className="modal-form"
                        >
                            <label>
                                Customer Name / نام

                                <input
                                    type="text"
                                    required
                                    value={editCustomerForm.name}
                                    onChange={(e) =>
                                        setEditCustomerForm((p) => ({
                                            ...p,
                                            name: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <label>
                                Phone Number / فون

                                <input
                                    type="text"
                                    value={editCustomerForm.phone}
                                    onChange={(e) =>
                                        setEditCustomerForm((p) => ({
                                            ...p,
                                            phone: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-credit"
                                    onClick={handleDeleteCustomer}
                                >
                                    Delete Customer
                                </button>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={savingEditCustomer}
                                >
                                    {savingEditCustomer
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Transaction Modal */}
            {showTxModal && selectedCustomer && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowTxModal(false)}
                >
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-head">
                            <h3>
                                {txForm.type === "credit"
                                    ? "Give Udhar / ادھار دیں"
                                    : "Receive Payment / رقم وصول کریں"}
                            </h3>

                            <button
                                type="button"
                                onClick={() => setShowTxModal(false)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateTransaction}
                            className="modal-form"
                        >
                            <label>
                                Type / قسم

                                <select
                                    value={txForm.type}
                                    onChange={(e) =>
                                        setTxForm((p) => ({
                                            ...p,
                                            type: e.target.value,
                                        }))
                                    }
                                >
                                    <option value="credit">
                                        Credit / ادھار
                                    </option>

                                    <option value="payment">
                                        Payment / وصولی
                                    </option>
                                </select>
                            </label>

                            <label>
                                Amount / رقم

                                <input
                                    type="number"
                                    min="1"
                                    step="any"
                                    required
                                    value={txForm.amount}
                                    onChange={(e) =>
                                        setTxForm((p) => ({
                                            ...p,
                                            amount: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <label>
                                Date / تاریخ

                                <input
                                    type="date"
                                    required
                                    value={txForm.date}
                                    onChange={(e) =>
                                        setTxForm((p) => ({
                                            ...p,
                                            date: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <label>
                                Note / نوٹ

                                <input
                                    type="text"
                                    placeholder="e.g. grocery, sugar, cash..."
                                    value={txForm.note}
                                    onChange={(e) =>
                                        setTxForm((p) => ({
                                            ...p,
                                            note: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-ghost"
                                    onClick={() => setShowTxModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={savingTx}
                                >
                                    {savingTx
                                        ? "Saving..."
                                        : "Save Transaction"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Transaction Modal */}
            {txToEdit && (
                <div
                    className="modal-backdrop"
                    onClick={() => setTxToEdit(null)}
                >
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-head">
                            <h3>Edit Transaction / ترمیم</h3>

                            <button
                                type="button"
                                onClick={() => setTxToEdit(null)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleUpdateTransaction}
                            className="modal-form"
                        >
                            <label>
                                Type / قسم

                                <select
                                    value={editTxForm.type}
                                    onChange={(e) =>
                                        setEditTxForm((p) => ({
                                            ...p,
                                            type: e.target.value,
                                        }))
                                    }
                                >
                                    <option value="credit">
                                        Credit / ادھار
                                    </option>

                                    <option value="payment">
                                        Payment / وصولی
                                    </option>
                                </select>
                            </label>

                            <label>
                                Amount / رقم

                                <input
                                    type="number"
                                    min="1"
                                    step="any"
                                    required
                                    value={editTxForm.amount}
                                    onChange={(e) =>
                                        setEditTxForm((p) => ({
                                            ...p,
                                            amount: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <label>
                                Date / تاریخ

                                <input
                                    type="date"
                                    required
                                    value={editTxForm.date}
                                    onChange={(e) =>
                                        setEditTxForm((p) => ({
                                            ...p,
                                            date: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <label>
                                Note / نوٹ

                                <input
                                    type="text"
                                    value={editTxForm.note}
                                    onChange={(e) =>
                                        setEditTxForm((p) => ({
                                            ...p,
                                            note: e.target.value,
                                        }))
                                    }
                                />
                            </label>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-ghost"
                                    onClick={() => setTxToEdit(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={savingEditTx}
                                >
                                    {savingEditTx
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Transaction Confirmation Modal */}
            {txToDelete && (
                <div
                    className="modal-backdrop"
                    onClick={() => setTxToDelete(null)}
                >
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-head">
                            <h3>Delete Transaction</h3>

                            <button
                                type="button"
                                onClick={() => setTxToDelete(null)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="modal-copy">
                            Are you sure you want to delete this{" "}
                            <strong>{txToDelete.type}</strong> entry of{" "}
                            <strong>
                                {Number(
                                    txToDelete.amount || 0
                                ).toLocaleString()}
                            </strong>?
                        </p>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn-ghost"
                                onClick={() => setTxToDelete(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="btn-credit"
                                disabled={deletingTx}
                                onClick={confirmDeleteTransaction}
                            >
                                {deletingTx
                                    ? "Deleting..."
                                    : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
