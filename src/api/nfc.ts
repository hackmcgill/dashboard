import { APIRoute } from '../config';
import API from './api';

class NfcAPI {
  constructor() {
    API.createEntity(APIRoute.NFC_ASSIGN);
    API.createEntity(APIRoute.NFC);
  }

  /**
   * Get the account associated with an NFC ID.
   * @param nfcId The id of the NFC tag to be queried
   * @returns The id of the account associated with the NFC tag or null if no account is associated with the NFC tag
   */
  public async get(nfcId: string): Promise<any> {
    return await API.getEndpoint(APIRoute.NFC).getOne({ id: nfcId });
  }

  /**
   * Assigns an NFC ID to an account.
   * @param {String} nfcId The id of the NFC tag to be assigned
   * @param {String} accountId The id of the account to which the NFC tag should be assigned
   */
  public async assign(nfcId: string, accountId: string): Promise<void> {
    await API.getEndpoint(APIRoute.NFC_ASSIGN).patch(
      { id: nfcId },
      { accountId }
    );
  }
}

export const Nfc = new NfcAPI();

export default Nfc;
