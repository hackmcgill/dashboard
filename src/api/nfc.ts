import { AxiosPromise } from 'axios';
import { APIRoute, INfcLink } from '../config';
import API from './api';
import APIResponse from './APIResponse';

class NfcAPI {
  constructor() {
    API.createEntity(APIRoute.NFC_ASSIGN);
    API.createEntity(APIRoute.NFC_UNASSIGN);
    API.createEntity(APIRoute.NFC_MEAL);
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
  public async assignByAccountId(
    nfcId: string,
    accountId: string
  ): Promise<void> {
    await API.getEndpoint(APIRoute.NFC_ASSIGN).patch(
      { id: nfcId },
      { accountId }
    );
  }

  /**
   * Get all NFC tags, along with the email of the account each is assigned to.
   */
  public getAll(): AxiosPromise<APIResponse<INfcLink[]>> {
    return API.getEndpoint(APIRoute.NFC).getAll();
  }

  /**
   * Assigns an NFC ID to the account with the given email.
   * @param {String} nfcId The id of the NFC tag to be assigned
   * @param {String} email The email of the account to which the NFC tag should be assigned
   */
  public async assignByEmail(nfcId: string, email: string): Promise<void> {
    await API.getEndpoint(APIRoute.NFC_ASSIGN).patch({ id: nfcId }, { email });
  }

  /**
   * Unassigns an NFC ID from its account.
   * @param {String} nfcId The id of the NFC tag to be unassigned
   */
  public async unassign(nfcId: string): Promise<void> {
    await API.getEndpoint(APIRoute.NFC_UNASSIGN).patch({ id: nfcId }, {});
  }

  /**
   * Tracks the meal currently being served for the account that an NFC tag is assigned to.
   * @param {String} nfcId The id of the NFC tag
   * @returns The name of the meal that was tracked
   */
  public trackMeal(nfcId: string): AxiosPromise<APIResponse<{ meal: string }>> {
    return API.getEndpoint(APIRoute.NFC_MEAL).create({}, { subURL: nfcId });
  }
}

export const Nfc = new NfcAPI();

export default Nfc;
