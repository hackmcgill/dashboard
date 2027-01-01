import React from 'react';
import Helmet from 'react-helmet';

import { HACKATHON_NAME } from '../../config';
import NfcLinks from '../../features/Nfc/NfcLinks';
import { H1, MaxWidthBox } from '../../shared/Elements';
import WithToaster from '../../shared/HOC/withToaster';
import theme from '../../shared/Styles/theme';

const NfcAdminPage: React.FC = () => (
  <>
    <Helmet>
      <title>NFC Tags | {HACKATHON_NAME}</title>
    </Helmet>
    <MaxWidthBox m={'auto'} maxWidth={'1000px'} width={1}>
      <H1
        color={theme.colors.red}
        fontSize={'30px'}
        textAlign={'center'}
        marginLeft={'0px'}
      >
        NFC Tags
      </H1>
      <NfcLinks />
    </MaxWidthBox>
  </>
);

export default WithToaster(NfcAdminPage);
