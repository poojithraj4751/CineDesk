import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Download, ExternalLink, Calendar, CreditCard } from "lucide-react";
import axios from "axios";
import { useApp } from "../context/AppContext";

const API_URL = "http://localhost:5000/api";

export default function Transactions() {
  const { state } = useApp();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/transactions`, {
          params: { userId: state.user?.uid || "guest" }
        });
        setTransactions(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, [state.user]);

  const filtered = transactions.filter(t => {
    const matchesFilter = filter === "all" || t.status === filter;
    const matchesSearch = t.movieTitle?.toLowerCase().includes(search.toLowerCase()) || t.orderId.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const downloadReceipt = (t) => {
    const content = `
CINEDESK PAYMENT RECEIPT
=======================
Order ID: ${t.orderId}
Payment ID: ${t.paymentId || 'N/A'}
Movie: ${t.movieTitle}
Amount: ₹${t.amount}
Status: ${t.status.toUpperCase()}
Date: ${new Date(t.createdAt).toLocaleString()}
=======================
Thank you for choosing CineDesk!
    `.trim();
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `Receipt_${t.orderId}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-primary pt-24 pb-12 px-4">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white font-display mb-2">Transaction <span className="text-accent">History</span></h1>
            <p className="text-slate-400">View and manage your recent ticket purchases.</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                className="bg-secondary border border-slate-700/50 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:border-accent transition w-full md:w-64"
                placeholder="Search by movie or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select 
              className="bg-secondary border border-slate-700/50 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-accent transition"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="created">Pending</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-secondary rounded-2xl p-12 text-center border border-slate-700/50 border-dashed">
            <CreditCard className="mx-auto text-slate-600 mb-4" size={48} />
            <h3 className="text-white font-bold text-xl mb-2">No transactions found</h3>
            <p className="text-slate-500">When you book tickets, your history will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-sm uppercase tracking-wider">
                  <th className="pb-4 font-semibold">Movie & Order ID</th>
                  <th className="pb-4 font-semibold">Date</th>
                  <th className="pb-4 font-semibold">Amount</th>
                  <th className="pb-4 font-semibold">Status</th>
                  <th className="pb-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map((t) => (
                  <motion.tr 
                    key={t._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="group hover:bg-slate-800/50 transition"
                  >
                    <td className="py-6">
                      <div className="font-bold text-white group-hover:text-accent transition">{t.movieTitle}</div>
                      <div className="text-xs text-slate-500 mt-1 uppercase font-mono">{t.orderId}</div>
                    </td>
                    <td className="py-6">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Calendar size={14} />
                        <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="py-6">
                      <div className="text-white font-black">₹{t.amount}</div>
                    </td>
                    <td className="py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                        t.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 
                        t.status === 'failed' ? 'bg-red-500/10 text-red-500' : 
                        'bg-accent/10 text-accent'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => downloadReceipt(t)}
                          className="p-2 text-slate-400 hover:text-white transition bg-slate-800 rounded-lg"
                          title="Download Receipt"
                        >
                          <Download size={16} />
                        </button>
                        <button 
                          className="p-2 text-slate-400 hover:text-white transition bg-slate-800 rounded-lg"
                          title="View Details"
                        >
                          <ExternalLink size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
