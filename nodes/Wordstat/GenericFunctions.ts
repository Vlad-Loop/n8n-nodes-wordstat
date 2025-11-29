import {
    IDataObject,
    IHttpRequestMethods,
    IExecuteFunctions,
    IHookFunctions,
    ILoadOptionsFunctions,
    NodeApiError,
} from 'n8n-workflow';

export async function wordstatApiRequest(
    this: IHookFunctions | IExecuteFunctions | ILoadOptionsFunctions,
    method: IHttpRequestMethods,
    endpoint: string,
    body: IDataObject = {},
    query: IDataObject = {},
): Promise<any> {
    const credentials = await this.getCredentials('wordstatApi');

    const options = {
        method,
        headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'Authorization': `Bearer ${credentials.accessToken}`,
        },
        body,
        qs: query,
        uri: `https://api.wordstat.yandex.net${endpoint}`,
        json: true,
    };

    try {
        const response = await this.helpers.request(options);
        return response;
    } catch (error) {
        throw new NodeApiError(this.getNode(), error as any);
    }
}
