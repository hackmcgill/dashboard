import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import Settings from '../../api/settings';
import { toast } from 'react-toastify';
import Account from '../../api/account';
import { UserType } from '../../config';
import WithToasterContainer from '../../shared/HOC/withToaster';

const NfcPage: React.FC = () => {
  const [checkinOpen, setCheckinOpen] = useState<boolean>(false);
  const [accountType, setAccountType] = useState<UserType | null>(null);

  const { id: nfcId } = useParams();

  useEffect(() => {
    (async () => {
      try {
        const settings = await Settings.get();
        setCheckinOpen(settings.data.data.checkinOpen);
      } catch (error) {
        toast.error('Failed to fetch settings');
      }

      try {
        const account = await Account.getSelf();
        setAccountType(account.data.data.accountType);
        toast.success('succ');
      } catch (error) {
        toast.error('Failed to fetch account type information');
      }
    })();
  }, []);

  if (
    (accountType === UserType.STAFF || accountType === UserType.VOLUNTEER) &&
    checkinOpen
  ) {
    return (
      <>
        <h1>{nfcId}</h1>
        <p>{checkinOpen ? 'Check-in is open' : 'Check-in is closed'}</p>
        <p>
          {accountType
            ? `Account type: ${accountType}`
            : 'Loading account type...'}
        </p>
      </>
    );
  }

  return <h1>{nfcId}</h1>;
};

export default WithToasterContainer(NfcPage);
