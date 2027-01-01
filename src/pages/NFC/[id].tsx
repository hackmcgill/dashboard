import { Box } from '@rebass/grid';
import { useEffect, useState } from 'react';
import Helmet from 'react-helmet';
import { useParams } from 'react-router';
import { toast } from 'react-toastify';
import { Account, Nfc, Settings } from '../../api';
import { FrontendRoute, HACKATHON_NAME, UserType } from '../../config';
import HackerCheckin from '../../features/Checkin/HackerCheckin';
import TrackMeal from '../../features/Nfc/TrackMeal';
import {
  Button,
  ButtonVariant,
  H1,
  LinkDuo,
  Paragraph,
} from '../../shared/Elements';
import WithToasterContainer from '../../shared/HOC/withToaster';
import { getNfcUrl } from '../../util';

interface INfcHolder {
  accountId: string | null;
  email: string | null;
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

const NfcTagPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isValidNfc, setIsValidNfc] = useState<boolean>(false);
  const [nfcHolderInfo, setNfcHolderInfo] = useState<INfcHolder>({
    accountId: null,
    email: null,
  });
  const [registrationOpen, setRegistrationOpen] = useState<boolean>(false);
  const [currentMeal, setCurrentMeal] = useState<string>('');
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

      let userType: UserType | null = null;
      try {
        const account = await Account.getSelf();
        userType = account.data.data.accountType as UserType;
        setAccountType(userType);
      } catch (error) {
        toast.error('Failed to fetch account type information');
      }

      if (accountId) {
        const holder: INfcHolder = {
          accountId,
          email: null,
        };
        if (userType !== UserType.VOLUNTEER) {
          try {
            const account = await Account.get(accountId);
            holder.email = account.data.data.email;
          } catch (error) {
            toast.error('Failed to fetch NFC holder information');
          }
        }
        setNfcHolderInfo(holder);
      }

      try {
        const settings = await Settings.get();
        setRegistrationOpen(settings.data.data.registrationOpen);
        setCurrentMeal(settings.data.data.currentMeal || '');
      } catch (error) {
        toast.error('Failed to fetch settings');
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

  if (
    nfcHolderInfo.accountId &&
    currentMeal &&
    accountType === UserType.VOLUNTEER
  ) {
    return (
      <Box
        width="440px"
        mx="auto"
        pt="30px"
        pb="120px"
        style={{ maxWidth: '100%' }}
      >
        <TrackMeal
          key={nfcId}
          nfcId={nfcId}
          meal={currentMeal}
          isAutomatic={true}
        />
      </Box>
    );
  }

  // Staff also open tags to manage them, so they confirm before a meal is tracked
  const canTrackMeals =
    accountType === UserType.STAFF || accountType === UserType.HACKBOARD;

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
          This NFC tag has already been assigned
          {nfcHolderInfo.email && ` to ${nfcHolderInfo.email}`}.
        </Paragraph>

        {canTrackMeals && currentMeal && (
          <TrackMeal
            key={nfcId}
            nfcId={nfcId}
            meal={currentMeal}
            isAutomatic={false}
          />
        )}

        {accountType === UserType.STAFF && (
          <Box mb="10px">
            <LinkDuo
              to={`${FrontendRoute.NFC_ADMIN_PAGE}?search=${encodeURIComponent(
                getNfcUrl(nfcId)
              )}`}
            >
              <Button type="button" variant={ButtonVariant.Primary}>
                Manage NFC tag
              </Button>
            </LinkDuo>
          </Box>
        )}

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
    (accountType === UserType.STAFF) &&
    registrationOpen
  ) {
    return <HackerCheckin nfcId={nfcId} />;
  }

  return (
    <Box
      width="440px"
      mx="auto"
      pt="30px"
      pb="120px"
      style={{ maxWidth: '100%' }}
    >
      <H1 marginBottom="0">NFC tag not assigned</H1>
      <Paragraph>
        This NFC tag has not been assigned to anyone yet. Please visit the
        check-in desk.
      </Paragraph>
    </Box>
  );
};

export default WithToasterContainer(NfcTagPage);
