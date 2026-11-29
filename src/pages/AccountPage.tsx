import React, { useState } from 'react';
import { useRouter } from '../router/RouterContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useOrders } from '../context/OrderContext';
import { BackButton } from '../components/common/BackButton';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import {
  User as UserIcon,
  MapPin,
  Package,
  Heart,
  Plus,
  Trash2,
  LogOut,
  Edit2,
  Check,
} from 'lucide-react';

export const AccountPage: React.FC = () => {
  const { navigate } = useRouter();
  const { user, isLoggedIn, logout, addAddress, removeAddress, setDefaultAddress, updateProfile } = useAuth();
  const { totalWishlistItems } = useWishlist();
  const { orders } = useOrders();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    streetAddress: '',
    landmark: '',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122002',
    type: 'Home' as 'Home' | 'Work' | 'Other',
    isDefault: false,
  });

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-champagne-light text-gold-deep flex items-center justify-center mx-auto mb-4 border border-champagne/50">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-charcoal">
          Please Sign In
        </h2>
        <p className="text-xs text-charcoal-soft mt-2">
          You need to be logged in to view your profile and saved delivery addresses.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="mt-6 px-6 py-2.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer"
        >
          Sign In to Demo Account
        </button>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(profileName, profilePhone);
    setIsEditingProfile(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress(newAddr);
    setShowAddressModal(false);
    setNewAddr({
      fullName: user.name,
      phone: user.phone,
      streetAddress: '',
      landmark: '',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122002',
      type: 'Home',
      isDefault: false,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Navigation Breadcrumb & Back Button */}
      <div className="flex items-center gap-3 pb-3 border-b border-champagne/50 flex-wrap">
        <BackButton fallback="/" label="Back to Home" />
        <Breadcrumbs items={[{ label: 'My Account & Profile' }]} />
      </div>

      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            My Account & Profile
          </h1>
          <p className="text-xs text-charcoal-soft mt-0.5">
            Manage your personal credentials, address book, and order activity
          </p>
        </div>

        <button
          onClick={logout}
          className="px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Profile Card & Shortcuts (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Profile Card */}
          <div className="bg-white rounded-3xl border border-champagne/50 p-6 shadow-xs text-center space-y-4">
            <div className="relative w-20 h-20 mx-auto">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover border-2 border-gold"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-charcoal text-white flex items-center justify-center font-bold text-2xl">
                  {user.name.charAt(0)}
                </div>
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-charcoal">{user.name}</h2>
              <p className="text-xs text-charcoal-soft">{user.email}</p>
              <p className="text-xs text-charcoal-soft">{user.phone}</p>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-gold/15 text-gold-deep text-[10px] font-semibold border border-gold/30">
                Verified Customer
              </span>
            </div>

            {!isEditingProfile ? (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="w-full py-2 bg-ivory hover:bg-champagne-light text-charcoal text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-champagne/50 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-gold-deep" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-3 pt-2 text-left text-xs">
                <div>
                  <label className="font-semibold text-charcoal-soft block mb-1">Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                  />
                </div>
                <div>
                  <label className="font-semibold text-charcoal-soft block mb-1">Phone</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-ivory border border-champagne/50 rounded-xl text-xs text-charcoal"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-charcoal text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-3 py-1.5 border border-champagne/50 text-charcoal-soft rounded-xl text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Activity Shortcuts */}
          <div className="bg-white rounded-3xl border border-champagne/50 p-5 shadow-xs space-y-2 text-xs">
            <h4 className="font-bold text-charcoal uppercase tracking-wider text-[11px] mb-2">
              Quick Shortcuts
            </h4>

            <button
              onClick={() => navigate('/orders')}
              className="w-full p-3 rounded-xl bg-ivory hover:bg-champagne-light text-charcoal hover:text-gold-deep flex items-center justify-between transition-colors font-medium cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4 text-gold-deep" />
                <span>My Orders & Live Tracking</span>
              </div>
              <span className="font-bold text-charcoal">{orders.length}</span>
            </button>

            <button
              onClick={() => navigate('/wishlist')}
              className="w-full p-3 rounded-xl bg-ivory hover:bg-champagne-light text-charcoal hover:text-gold-deep flex items-center justify-between transition-colors font-medium cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Saved Wishlist Items</span>
              </div>
              <span className="font-bold text-charcoal">{totalWishlistItems}</span>
            </button>
          </div>

        </div>

        {/* Right Column: Saved Delivery Addresses (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-champagne/50 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-champagne/50">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-gold-deep" />
                <div>
                  <h3 className="text-base font-bold text-charcoal">Saved Delivery Addresses</h3>
                  <p className="text-xs text-charcoal-soft">Used for swift 1-click doorstep delivery</p>
                </div>
              </div>

              <button
                onClick={() => setShowAddressModal(true)}
                className="px-3.5 py-2 bg-charcoal hover:bg-gold-deep text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Address</span>
              </button>
            </div>

            {/* Address List */}
            <div className="space-y-4">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    addr.isDefault
                      ? 'border-gold bg-champagne-light/30 shadow-xs'
                      : 'border-champagne/50 bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-champagne/50">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-charcoal">{addr.fullName}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-ivory text-charcoal-soft border border-champagne/50">
                        {addr.type}
                      </span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-charcoal text-white">
                          Default
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-charcoal-soft font-medium">{addr.phone}</span>
                  </div>

                  <p className="text-xs text-charcoal-soft mt-2 leading-relaxed">
                    {addr.streetAddress}
                    {addr.landmark ? `, Landmark: ${addr.landmark}` : ''}
                  </p>
                  <p className="text-xs text-charcoal-soft">
                    {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                  </p>

                  <div className="mt-3 pt-2 flex items-center justify-between text-xs">
                    {!addr.isDefault ? (
                      <button
                        onClick={() => setDefaultAddress(addr.id)}
                        className="text-gold-deep hover:underline font-semibold cursor-pointer"
                      >
                        Set as Default Address
                      </button>
                    ) : (
                      <span className="text-gold-deep font-semibold flex items-center gap-1 text-[11px]">
                        <Check className="w-3.5 h-3.5" />
                        Selected for current checkouts
                      </span>
                    )}

                    {user.addresses.length > 1 && (
                      <button
                        onClick={() => removeAddress(addr.id)}
                        className="text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setShowAddressModal(false)}
          />
          <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 z-10 animate-in fade-in zoom-in-95 border border-champagne/50">
            <h3 className="text-base font-bold text-charcoal pb-2 border-b border-champagne/50">
              Add New Delivery Address
            </h3>

            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal-soft mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newAddr.fullName}
                    onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-charcoal-soft mb-1">Mobile Phone</label>
                  <input
                    type="tel"
                    required
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-charcoal-soft mb-1">Flat / House / Street</label>
                <input
                  type="text"
                  required
                  value={newAddr.streetAddress}
                  onChange={(e) => setNewAddr({ ...newAddr, streetAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal-soft mb-1">PIN Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={newAddr.pincode}
                    onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-charcoal-soft mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory border border-champagne/50 rounded-xl text-charcoal"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-charcoal hover:bg-gold-deep text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2.5 border border-champagne/50 text-charcoal-soft text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
