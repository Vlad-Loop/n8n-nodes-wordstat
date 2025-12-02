import {
    IExecuteFunctions,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
} from 'n8n-workflow';

import { wordstatApiRequest } from './GenericFunctions';
import { disclaimerBlocks } from '../shared/Disclaimers';

export class Wordstat implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Wordstat',
        name: 'wordstat',
        icon: 'file:wordstat.svg',
        group: ['transform'],
        version: 1,
        subtitle: '={{$parameter["operation"]}}',
        description: 'Interact with Yandex Wordstat API',
        usableAsTool: true,
        defaults: {
            name: 'Wordstat',
        },
        inputs: ['main'],
        outputs: ['main'],
        credentials: [
            {
                name: 'wordstatApi',
                required: true,
            },
        ],
        properties: [
            ...disclaimerBlocks,
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                noDataExpression: true,
                options: [
                    {
                        name: 'Get Regions Tree',
                        value: 'getRegionsTree',
                        description: 'Get the tree of regions',
                        action: 'Get regions tree',
                    },
                    {
                        name: 'Top Requests',
                        value: 'topRequests',
                        description: 'Get popular requests containing the phrase',
                        action: 'Get top requests',
                    },
                    {
                        name: 'Dynamics',
                        value: 'dynamics',
                        description: 'Get dynamics of requests over time',
                        action: 'Get dynamics',
                    },
                    {
                        name: 'Regions',
                        value: 'regions',
                        description: 'Get distribution of requests by regions',
                        action: 'Get regions distribution',
                    },
                    {
                        name: 'User Info',
                        value: 'userInfo',
                        description: 'Get current user limits and quota',
                        action: 'Get user info',
                    },
                ],
                default: 'topRequests',
            },

            // Top Requests Fields
            {
                displayName: 'Phrase',
                name: 'phrase',
                type: 'string',
                required: true,
                displayOptions: {
                    show: {
                        operation: ['topRequests', 'dynamics', 'regions'],
                    },
                },
                default: '',
                description: 'The phrase to search for. Supports operators like "+".',
            },
            {
                displayName: 'Number of Phrases',
                name: 'numPhrases',
                type: 'number',
                displayOptions: {
                    show: {
                        operation: ['topRequests'],
                    },
                },
                default: 50,
                description: 'Number of phrases in response. Default is 50, max is 2000.',
            },
            {
                displayName: 'Regions',
                name: 'regions',
                type: 'json',
                displayOptions: {
                    show: {
                        operation: ['topRequests', 'dynamics'],
                    },
                },
                default: '[]',
                description: 'List of region IDs (e.g. [213, 2]). You can get values from "Get Regions Tree" operation. Default is all regions.',
            },
            {
                displayName: 'Devices',
                name: 'devices',
                type: 'multiOptions',
                displayOptions: {
                    show: {
                        operation: ['topRequests', 'dynamics', 'regions'],
                    },
                },
                options: [
                    {
                        name: 'Desktop',
                        value: 'desktop',
                    },
                    {
                        name: 'Phone',
                        value: 'phone',
                    },
                    {
                        name: 'Tablet',
                        value: 'tablet',
                    },
                ],
                default: [],
                description: 'List of device types. If empty, defaults to all.',
            },

            // Dynamics Fields
            {
                displayName: 'Period',
                name: 'period',
                type: 'options',
                required: true,
                displayOptions: {
                    show: {
                        operation: ['dynamics'],
                    },
                },
                options: [
                    {
                        name: 'Daily',
                        value: 'daily',
                    },
                    {
                        name: 'Weekly',
                        value: 'weekly',
                    },
                    {
                        name: 'Monthly',
                        value: 'monthly',
                    },
                ],
                default: 'monthly',
                description: 'Aggregation period. Monthly, weekly, or daily.',
            },
            {
                displayName: 'From Date',
                name: 'fromDate',
                type: 'dateTime',
                required: true,
                displayOptions: {
                    show: {
                        operation: ['dynamics'],
                    },
                },
                default: '',
                description: 'Start date of the period (YYYY-MM-DD). Daily: last 60 days. Weekly/Monthly: from 2018-01-01. Monthly: must be 1st day of month. Weekly: must be Monday.',
            },
            {
                displayName: 'To Date',
                name: 'toDate',
                type: 'dateTime',
                displayOptions: {
                    show: {
                        operation: ['dynamics'],
                    },
                },
                default: '',
                description: 'End date of the period (YYYY-MM-DD). Monthly: must be last day of month. Weekly: must be Sunday. Defaults: last month end (monthly), last Sunday (weekly), yesterday (daily).',
            },

            // Regions Fields
            {
                displayName: 'Region Type',
                name: 'regionType',
                type: 'options',
                displayOptions: {
                    show: {
                        operation: ['regions'],
                    },
                },
                options: [
                    {
                        name: 'All',
                        value: 'all',
                    },
                    {
                        name: 'Cities',
                        value: 'cities',
                    },
                    {
                        name: 'Regions',
                        value: 'regions',
                    },
                ],
                default: 'all',
                description: 'Type of regions to show: cities, regions, or all.',
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];

        const operation = this.getNodeParameter('operation', 0) as string;

        for (let i = 0; i < items.length; i++) {
            try {
                let responseData;
                const body: any = {};

                if (operation === 'getRegionsTree') {
                    responseData = await wordstatApiRequest.call(this, 'POST', '/v1/getRegionsTree', {});
                } else if (operation === 'topRequests') {
                    const phrase = this.getNodeParameter('phrase', i) as string;
                    const numPhrases = this.getNodeParameter('numPhrases', i) as number;
                    const regionsJson = this.getNodeParameter('regions', i) as string;
                    const devices = this.getNodeParameter('devices', i) as string[];

                    body.phrase = phrase;
                    if (numPhrases) body.numPhrases = numPhrases;

                    if (regionsJson) {
                        let regions;
                        if (typeof regionsJson === 'string') {
                            try {
                                regions = JSON.parse(regionsJson);
                            } catch (error) {
                                regions = [];
                            }
                        } else {
                            regions = regionsJson;
                        }
                        if (Array.isArray(regions) && regions.length > 0) {
                            body.regions = regions;
                        }
                    }

                    if (devices && devices.length > 0) {
                        body.devices = devices;
                    }

                    responseData = await wordstatApiRequest.call(this, 'POST', '/v1/topRequests', body);
                } else if (operation === 'dynamics') {
                    const phrase = this.getNodeParameter('phrase', i) as string;
                    const period = this.getNodeParameter('period', i) as string;
                    const fromDate = this.getNodeParameter('fromDate', i) as string;
                    const toDate = this.getNodeParameter('toDate', i) as string;
                    const regionsJson = this.getNodeParameter('regions', i) as string;
                    const devices = this.getNodeParameter('devices', i) as string[];

                    body.phrase = phrase;
                    body.period = period;
                    body.fromDate = fromDate.split('T')[0];
                    if (toDate) body.toDate = toDate.split('T')[0];

                    if (regionsJson) {
                        let regions;
                        if (typeof regionsJson === 'string') {
                            try {
                                regions = JSON.parse(regionsJson);
                            } catch (error) {
                                regions = [];
                            }
                        } else {
                            regions = regionsJson;
                        }
                        if (Array.isArray(regions) && regions.length > 0) {
                            body.regions = regions;
                        }
                    }

                    if (devices && devices.length > 0) {
                        body.devices = devices;
                    }

                    responseData = await wordstatApiRequest.call(this, 'POST', '/v1/dynamics', body);
                } else if (operation === 'regions') {
                    const phrase = this.getNodeParameter('phrase', i) as string;
                    const regionType = this.getNodeParameter('regionType', i) as string;
                    const devices = this.getNodeParameter('devices', i) as string[];

                    body.phrase = phrase;
                    if (regionType) body.regionType = regionType;

                    if (devices && devices.length > 0) {
                        body.devices = devices;
                    }

                    responseData = await wordstatApiRequest.call(this, 'POST', '/v1/regions', body);
                } else if (operation === 'userInfo') {
                    responseData = await wordstatApiRequest.call(this, 'POST', '/v1/userInfo', {});
                }

                const executionData = this.helpers.constructExecutionMetaData(
                    this.helpers.returnJsonArray(responseData as any),
                    { itemData: { item: i } },
                );
                returnData.push(...executionData);
            } catch (error) {
                if (this.continueOnFail()) {
                    const executionData = this.helpers.constructExecutionMetaData(
                        this.helpers.returnJsonArray({ error: (error as Error).message }),
                        { itemData: { item: i } },
                    );
                    returnData.push(...executionData);
                    continue;
                }
                throw error;
            }
        }

        return [returnData];
    }
}
