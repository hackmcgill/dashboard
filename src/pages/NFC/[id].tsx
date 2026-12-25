import { Box } from '@rebass/grid';
import { useEffect, useState } from 'react';
import Helmet from 'react-helmet';
import { useParams } from 'react-router';
import { toast } from 'react-toastify';
import { Account, Hacker, Nfc, Settings } from '../../api';
import { FrontendRoute, HACKATHON_NAME, UserType } from '../../config';
import HackerCheckin from '../../features/Checkin/HackerCheckin';
import {
  Button,
  ButtonVariant,
  H1,
  LinkDuo,
  Paragraph,
} from '../../shared/Elements';
import WithToasterContainer from '../../shared/HOC/withToaster';

interface INfcHolder {
  accountId: string | null;
  email: string | null;
  hackerApplicationLink: string | null;
}

const NfcNotFound: React.FC = () => (
  <>
    <Helmet>
      <title>NFC tag not found | {HACKATHON_NAME}</title>
    </Helmet>

    <Box
      width="440px"
      mx="auto"
      pt="30px"
      pb="120px"
      style={{ maxWidth: '100%' }}
    >
      <H1 marginBottom="0">NFC tag not found</H1>
      <Paragraph>
        There is no NFC tag associated with this URL. Double-check the link or
        try scanning the tag again.
      </Paragraph>

      <LinkDuo to={FrontendRoute.HOME_PAGE}>
        <Button
          type="button"
          variant={ButtonVariant.Secondary}
          isOutlined={true}
        >
          Click to go home
        </Button>
      </LinkDuo>
    </Box>
  </>
);

const NfcPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isValidNfc, setIsValidNfc] = useState<boolean>(false);
  const [nfcHolderInfo, setNfcHolderInfo] = useState<INfcHolder>({
    accountId: null,
    email: null,
    hackerApplicationLink: null,
  });
  const [registrationOpen, setRegistrationOpen] = useState<boolean>(false);
  const [accountType, setAccountType] = useState<UserType | null>(null);

  const { id: nfcId } = useParams();

  useEffect(() => {
    (async () => {
      if (!nfcId) {
        setIsLoading(false);
        return;
      }

      let accountId: string | null = null;
      try {
        const nfcData = await Nfc.get(nfcId);
        accountId = nfcData.data.data.accountId || null;
        setIsValidNfc(true);
      } catch (error: any) {
        setIsLoading(false);
        return;
      }

      if (accountId) {
        const holder: INfcHolder = {
          accountId,
          email: null,
          hackerApplicationLink: null,
        };
        try {
          const account = await Account.get(accountId);
          holder.email = account.data.data.email;

          const hacker = await Hacker.getByEmail(account.data.data.email);
          holder.hackerApplicationLink = FrontendRoute.VIEW_HACKER_PAGE.replace(
            ':id',
            hacker.data.data.id
          );
        } catch (error) {
          toast.error('Failed to fetch NFC holder information');
        }
        setNfcHolderInfo(holder);
      }

      try {
        const settings = await Settings.get();
        setRegistrationOpen(settings.data.data.registrationOpen);
      } catch (error) {
        toast.error('Failed to fetch settings');
      }

      try {
        const account = await Account.getSelf();
        setAccountType(account.data.data.accountType);
      } catch (error) {
        toast.error('Failed to fetch account type information');
      }

      setIsLoading(false);
    })();
  }, [nfcId]);

  if (isLoading) {
    return null;
  }

  if (!nfcId || !isValidNfc) {
    return <NfcNotFound />;
  }

  if (nfcHolderInfo.accountId) {
    return (
      <Box
        width="440px"
        mx="auto"
        pt="30px"
        pb="120px"
        style={{ maxWidth: '100%' }}
      >
        <H1 marginBottom="0">NFC tag already assigned</H1>
        <Paragraph>
          This NFC tag has already been assigned to{' '}
          {
            <LinkDuo to={nfcHolderInfo.hackerApplicationLink || '/'}>
              {nfcHolderInfo.email ? nfcHolderInfo.email : 'Unknown Email'}
            </LinkDuo>
          }
          .
        </Paragraph>

        <LinkDuo to={FrontendRoute.HOME_PAGE}>
          <Button
            type="button"
            variant={ButtonVariant.Secondary}
            isOutlined={true}
          >
            Click to go home
          </Button>
        </LinkDuo>
      </Box>
    );
  }

  if (
    (accountType === UserType.STAFF || accountType === UserType.VOLUNTEER) &&
    registrationOpen
  ) {
    return <HackerCheckin nfcId={nfcId} />;
  }

  return <h1>{nfcId}</h1>;
};

export default WithToasterContainer(NfcPage);
