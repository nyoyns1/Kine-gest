import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CreditCard, ShieldCheck, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../src/lib/supabase';
import { useStore } from '../store';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  const invoiceData = location.state?.invoice || { id: 'INV-000', amount: 0 };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Store checkout data in Supabase
      const { error } = await supabase
        .from('orders')
        .insert([
          {
            patient_id: user?.id,
            patient_name: user?.name,
            invoice_id: invoiceData.id,
            amount: invoiceData.amount,
            card_name: formData.cardName,
            status: 'completed',
            created_at: new Date().toISOString(),
          },
        ]);

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        navigate('/patient-portal');
      }, 3000);
    } catch (error) {
      console.error('Error during checkout:', error);
      alert('Une erreur est survenue lors du paiement. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center animate-in zoom-in duration-500">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Paiement Réussi !</h2>
          <p className="text-slate-500 mb-8">
            Votre règlement pour la facture <span className="font-bold text-slate-900">{invoiceData.id}</span> a été enregistré avec succès.
          </p>
          <p className="text-sm text-slate-400">Redirection vers votre portail...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-8 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>Retour</span>
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">Finaliser votre paiement</h2>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold mb-4">Récapitulatif de la commande</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-bottom border-slate-50">
                  <span className="text-slate-500">Facture</span>
                  <span className="font-bold">{invoiceData.id}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-bottom border-slate-50">
                  <span className="text-slate-500">Patient</span>
                  <span className="font-bold">{user?.name}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="text-xl font-bold">Total à payer</span>
                  <span className="text-2xl font-black text-sky-600">{invoiceData.amount} DH</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-sky-50 text-sky-700 rounded-2xl text-sm">
              <ShieldCheck size={20} />
              <p>Paiement sécurisé par cryptage SSL 256-bits. Vos données bancaires ne sont jamais stockées en clair.</p>
            </div>
          </div>

          {/* Payment Form */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Nom sur la carte</label>
                <input
                  required
                  type="text"
                  name="cardName"
                  value={formData.cardName}
                  onChange={handleInputChange}
                  placeholder="M. JEAN DUPONT"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all uppercase"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Numéro de carte</label>
                <div className="relative">
                  <input
                    required
                    type="text"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    placeholder="0000 0000 0000 0000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all"
                  />
                  <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Expiration</label>
                  <input
                    required
                    type="text"
                    name="expiry"
                    value={formData.expiry}
                    onChange={handleInputChange}
                    placeholder="MM/YY"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">CVV</label>
                  <input
                    required
                    type="password"
                    name="cvv"
                    value={formData.cvv}
                    onChange={handleInputChange}
                    placeholder="***"
                    maxLength={3}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-sky-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Traitement en cours...</span>
                  </>
                ) : (
                  <>
                    <span>Payer {invoiceData.amount} DH</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
