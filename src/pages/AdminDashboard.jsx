import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DollarSign, Users, Ticket, TrendingUp, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export default function AdminDashboard() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllTransactions = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/transactions`, {
          params: { isAdmin: true }
        });
        setTransactions(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllTransactions();
  }, []);

  const totalRevenue = transactions.filter(t => t.status === 'success').reduce((sum, t) => sum + t.amount, 0);
  const successCount = transactions.filter(t => t.status === 'success').length;
  const failedCount = transactions.filter(t => t.status === 'failed').length;

  const stats = [
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-amber-500", trend: "+12.5%" },
    { label: "Total Bookings", value: successCount, icon: Ticket, color: "text-emerald-500", trend: "+8.2%" },
    { label: "Platform Users", value: "1,284", icon: Users, color: "text-blue-500", trend: "+5.1%" },
    { label: "Success Rate", value: `${Math.round((successCount / (transactions.length || 1)) * 100)}%`, icon: TrendingUp, color: "text-purple-500", trend: "+2.4%" },
  ];

  return (
    <div className="min-h-screen bg-primary pt-24 pb-12 px-4">
      <div className="container">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-white font-display mb-2">Revenue <span className="text-accent">Dashboard</span></h1>
          <p className="text-slate-400">Real-time financial analytics and transaction monitoring.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-slate-800 ${stat.color}`}>
                  <stat.icon size={24} />
                </div>
                <div className="flex items-center gap-1 text-emerald-500 text-xs font-black">
                  {stat.trend} <ArrowUpRight size={14} />
                </div>
              </div>
              <h4 className="text-slate-400 text-sm font-medium mb-1">{stat.label}</h4>
              <div className="text-2xl font-black text-white">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity size={18} className="text-accent" />
                  Recent Transactions
                </h3>
                <button className="text-accent text-sm font-bold hover:underline">View All</button>
              </div>

              {loading ? (
                <div className="py-20 text-center text-slate-500">Loading...</div>
              ) : (
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((t) => (
                    <div key={t._id} className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/50 hover:bg-slate-800 transition group">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          t.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                        }`}>
                          <Ticket size={20} />
                        </div>
                        <div>
                          <div className="text-white font-bold group-hover:text-accent transition">{t.movieTitle}</div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">{t.orderId}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-black">₹{t.amount}</div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold mt-0.5">{new Date(t.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Platform Health */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-secondary border border-slate-700/50 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-6">Payment Health</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Successful Payments</span>
                    <span className="text-white font-bold">{successCount}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(successCount / (transactions.length || 1)) * 100}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Failed Attempts</span>
                    <span className="text-white font-bold">{failedCount}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${(failedCount / (transactions.length || 1)) * 100}%` }}></div>
                  </div>
                </div>
                
                <div className="bg-primary rounded-xl p-4 mt-8">
                  <div className="flex items-center gap-3 text-accent mb-2">
                    <TrendingUp size={16} />
                    <span className="text-xs font-black uppercase tracking-wider">Revenue Forecast</span>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">Based on current trends, platform revenue is expected to grow by <span className="text-white font-bold">15%</span> in the next quarter.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
