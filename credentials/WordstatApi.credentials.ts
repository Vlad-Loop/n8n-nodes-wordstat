import {
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class WordstatApi implements ICredentialType {
	name = 'wordstatApi';
	displayName = 'Wordstat API';
	documentationUrl = 'https://yandex.ru/support2/wordstat/ru/content/api-wordstat';
	icon: Icon = 'file:wordstat.svg';

	properties: INodeProperties[] = [
		{
			displayName: 'OAuth Token',
			name: 'accessToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'OAuth token for Yandex API',
		},
		{
			displayName:
				'<b>This is not an official Community Node!</b><br/>All rights to trademarks, logos and other designations belong to their legal owners. This project is not an official Yandex product and was created by an independent developer for non-commercial purposes.',
			name: 'unofficialWarning',
			type: 'notice',
			default: '',
		},
		{
			displayName:
				'<b>Disclaimer</b><br/>This software is provided "as is", without any express or implied warranties, including, but not limited to, the warranty of merchantability or fitness for a particular purpose. The author is not responsible for any losses, including lost profits, arising from the use of this software. Use at your own risk.',
			name: 'disclaimer',
			type: 'notice',
			default: '',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.wordstat.yandex.net',
			url: '/v1/userInfo',
			method: 'POST',
			headers: {
				Authorization: '=Bearer {{$credentials.accessToken}}',
			},
		},
	};
}
