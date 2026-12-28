import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, MapPin, Plus, Trash2, User } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Input } from '@/components/ui';
import { api, getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { notify } from '@/utils/toast';

interface AddressRow {
  _id: string;
  fullName: string;
  phone: string;
  streetAddress: string;
  city: string;
  isDefault: boolean;
}

export function ProfileManager({ showAddresses = false }: { showAddresses?: boolean }) {
  const { user, setAuth } = useAuthStore();
  const queryClient = useQueryClient();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: '',
    streetAddress: '',
    city: 'Dhaka',
  });
  const [addingAddr, setAddingAddr] = useState(false);

  const addressesQuery = useQuery({
    queryKey: ['user', 'addresses'],
    queryFn: async () => (await api.get<{ data: AddressRow[] }>('/users/addresses')).data.data,
    enabled: showAddresses,
    retry: 0,
  });

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/users/profile', { name, phone, avatarUrl });
      setAuth(data.user);
      notify.success('Profile updated', 'Your personal information has been saved.');
    } catch (err) {
      notify.error('Update failed', getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || newPassword.length < 6) {
      notify.error('Invalid password', 'Enter current password and a new password (min 6 chars).');
      return;
    }
    setSavingPassword(true);
    try {
      const { data } = await api.patch('/users/change-password', {
        currentPassword,
        newPassword,
      });
      notify.success('Password updated', data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      notify.error('Could not update password', getApiErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddr.fullName || !newAddr.phone || !newAddr.streetAddress) {
      notify.error('Missing fields', 'Fill name, phone, and street address.');
      return;
    }
    setAddingAddr(true);
    try {
      await api.post('/users/addresses', newAddr);
      notify.success('Address saved');
      setNewAddr({ fullName: user?.name || '', phone: '', streetAddress: '', city: 'Dhaka' });
      queryClient.invalidateQueries({ queryKey: ['user', 'addresses'] });
    } catch (err) {
      notify.error('Failed', getApiErrorMessage(err));
    } finally {
      setAddingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.delete(`/users/addresses/${id}`);
      notify.info('Address removed');
      queryClient.invalidateQueries({ queryKey: ['user', 'addresses'] });
    } catch (err) {
      notify.error('Failed', getApiErrorMessage(err));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Personal Info */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-3">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-fresh-lime">
              <User className="h-6 w-6" />
            </div>
          )}
          <div>
            <p className="font-[var(--font-display)] text-base font-bold text-ink">{user?.name}</p>
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-ink">{user?.email}</p>
              <Badge variant="soft" className="capitalize">
                {user?.role}
              </Badge>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            label="Contact Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1700-000000"
          />
          <Input
            label="Profile Photo URL"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
          />
          <Button isLoading={savingProfile} onClick={handleSaveProfile}>
            Save Profile
          </Button>
        </div>
      </Card>

      {/* Change Password */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest">
            <Lock className="h-4.5 w-4.5" />
          </span>
          <h2 className="font-[var(--font-display)] text-lg font-bold text-ink">Change Password</h2>
        </div>
        <div className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="Min 6 chars with uppercase and lowercase letters."
          />
          <Button variant="outline" isLoading={savingPassword} onClick={handleChangePassword}>
            Update Password
          </Button>
        </div>
      </Card>

      {/* Saved Addresses (Customers) */}
      {showAddresses && (
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <h2 className="font-[var(--font-display)] text-lg font-bold text-ink">
              Saved Delivery Addresses
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Full name"
              value={newAddr.fullName}
              onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
            />
            <Input
              placeholder="Contact number"
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
            />
            <Input
              placeholder="Street address"
              value={newAddr.streetAddress}
              onChange={(e) => setNewAddr({ ...newAddr, streetAddress: e.target.value })}
            />
            <div className="flex gap-2">
              <Input
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              />
              <Button
                isLoading={addingAddr}
                onClick={handleAddAddress}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="mt-5">
            {!addressesQuery.data?.length ? (
              <EmptyState
                title="No saved addresses"
                description="Add a delivery address for faster checkout."
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {addressesQuery.data.map((a) => (
                  <div
                    key={a._id}
                    className="flex items-start justify-between rounded-[var(--radius-md)] border border-border-subtle bg-warm-cream/60 p-4"
                  >
                    <div className="text-sm">
                      <p className="font-bold text-ink">{a.fullName}</p>
                      <p className="text-xs text-muted-ink">{a.phone}</p>
                      <p className="mt-1 text-xs text-ink/80">
                        {a.streetAddress}, {a.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(a._id)}
                      aria-label="Delete address"
                      className="rounded p-1.5 text-muted-ink hover:bg-danger-soft hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
