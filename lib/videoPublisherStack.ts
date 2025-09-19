import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as appsync from 'aws-cdk-lib/aws-appsync';
import * as certificatemanager from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as stepfunctions from 'aws-cdk-lib/aws-stepfunctions';

export interface VideoPublisherStackProps extends cdk.StackProps {
}

/**
 * The AWS CloudFormation template for this Serverless application
 */
export class VideoPublisherStack extends cdk.Stack {
  public readonly serverlessDeploymentBucketName;
  public readonly serverlessDeploymentBucketAccelerated;
  /**
   * Current Lambda layer version
   */
  public readonly ffmpegLambdaLayerQualifiedArn;
  /**
   * Current Lambda layer hash
   */
  public readonly ffmpegLambdaLayerHash;
  /**
   * Current Lambda layer S3Key
   */
  public readonly ffmpegLambdaLayerS3Key;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherCopyStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherDeleteMediaStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherDraftsStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherEncoderStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherProcessLiveEventStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherPublishDraftsStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherPublishTtsStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherRepublishStateMachineArn;
  /**
   * Current StateMachine Arn
   */
  public readonly videoPublisherStateMachineArn;
  /**
   * URL of the service endpoint
   */
  public readonly serviceEndpoint;
  public readonly exportedCapiOutputBucketArn;
  public readonly exportedVideoPublisherBucketArn;
  public readonly domainName;
  public readonly distributionDomainName;
  public readonly hostedZoneId;

  public constructor(scope: cdk.App, id: string, props: VideoPublisherStackProps = {}) {
    super(scope, id, props);

    // Conditions
    const isProd = 'nonprod' === 'prod';

    // Resources
    const allAssetRevisionsLogGroup = new logs.CfnLogGroup(this, 'AllAssetRevisionsLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-allAssetRevisions',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const allessehNotifyLogGroup = new logs.CfnLogGroup(this, 'AllessehNotifyLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-allessehNotify',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const apiGatewayRestApi = new apigateway.CfnRestApi(this, 'ApiGatewayRestApi', {
      name: 'video-publisher-nonprod',
      endpointConfiguration: {
        types: [
          'EDGE',
        ],
      },
      policy: '',
    });

    const apiLogGroup = new logs.CfnLogGroup(this, 'ApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-api',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const controlMediaLiveChannelLogGroup = new logs.CfnLogGroup(this, 'ControlMediaLiveChannelLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-controlMediaLiveChannel',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const copyApiLogGroup = new logs.CfnLogGroup(this, 'CopyApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-copyApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const copyLogGroup = new logs.CfnLogGroup(this, 'CopyLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-copy',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const deleteAssetsApiLogGroup = new logs.CfnLogGroup(this, 'DeleteAssetsApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-deleteAssetsApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const deleteMediaApiLogGroup = new logs.CfnLogGroup(this, 'DeleteMediaApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-deleteMediaApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const deleteMediaLogGroup = new logs.CfnLogGroup(this, 'DeleteMediaLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-deleteMedia',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const encodeApiLogGroup = new logs.CfnLogGroup(this, 'EncodeApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-encodeApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const encodeLogGroup = new logs.CfnLogGroup(this, 'EncodeLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-encode',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const encoderPostProcessLogGroup = new logs.CfnLogGroup(this, 'EncoderPostProcessLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-encoderPostProcess',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const getLatestAssetsLogGroup = new logs.CfnLogGroup(this, 'GetLatestAssetsLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-getLatestAssets',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const getLiveUrlLogGroup = new logs.CfnLogGroup(this, 'GetLiveUrlLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-getLiveUrl',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const graphQlApiLogGroupRole = new iam.CfnRole(this, 'GraphQlApiLogGroupRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
    });

    const graphQlDomainCertificate = new certificatemanager.CfnCertificate(this, 'GraphQlDomainCertificate', {
      domainName: 'video-publisher.graphql.dev.shdsvc.dowjones.io',
      validationMethod: 'DNS',
      domainValidationOptions: [
        {
          domainName: 'video-publisher.graphql.dev.shdsvc.dowjones.io',
          hostedZoneId: 'ZEKZKC647IUUQ',
        },
      ],
    });
    graphQlDomainCertificate.cfnOptions.deletionPolicy = cdk.CfnDeletionPolicy.DELETE;

    const graphQlDsVideoEncodeStateTableRole = new iam.CfnRole(this, 'GraphQlDsVideoEncodeStateTableRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'AppSync-Datasource-VideoEncodeStateTable',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'dynamodb:GetItem',
                  'dynamodb:Query',
                  'dynamodb:UpdateItem',
                ],
                Resource: [
                  'arn:aws:dynamodb:us-east-1:827737064932:table/video-*',
                ],
              },
            ],
          },
        },
      ],
    });

    const jobMonitorLogGroup = new logs.CfnLogGroup(this, 'JobMonitorLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-jobMonitor',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const mediaInfoLogGroup = new logs.CfnLogGroup(this, 'MediaInfoLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-mediaInfo',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const mediaPackageHarvestRole = new iam.CfnRole(this, 'MediaPackageHarvestRole', {
      roleName: 'video-publisher-mediapackage-harvest',
      assumeRolePolicyDocument: {
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'mediapackage.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'main',
          policyDocument: {
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  's3:PutObject',
                  's3:GetObject',
                  's3:GetBucketRequestPayment',
                  's3:ListBucket',
                  's3:GetBucketLocation',
                ],
                Resource: [
                  'arn:aws:s3:::djsp-videostore-nonprod',
                  'arn:aws:s3:::djsp-videostore-nonprod/*',
                ],
              },
            ],
          },
        },
      ],
    });

    const mediaPackageMonitorLogGroup = new logs.CfnLogGroup(this, 'MediaPackageMonitorLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-mediaPackageMonitor',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const processLiveEventApiLogGroup = new logs.CfnLogGroup(this, 'ProcessLiveEventApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-processLiveEventApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const pubeditNotifyLogGroup = new logs.CfnLogGroup(this, 'PubeditNotifyLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-pubeditNotify',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const publishDraftApiLogGroup = new logs.CfnLogGroup(this, 'PublishDraftApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-publishDraftApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const publishTtsApiLogGroup = new logs.CfnLogGroup(this, 'PublishTtsApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-publishTtsApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const republishQueryLogGroup = new logs.CfnLogGroup(this, 'RepublishQueryLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-republishQuery',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const saveAssetDetailStateLogGroup = new logs.CfnLogGroup(this, 'SaveAssetDetailStateLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-saveAssetDetailState',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const saveAssetStateLogGroup = new logs.CfnLogGroup(this, 'SaveAssetStateLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-saveAssetState',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const saveDraftApiLogGroup = new logs.CfnLogGroup(this, 'SaveDraftApiLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-saveDraftApi',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const saveEncodingStateLogGroup = new logs.CfnLogGroup(this, 'SaveEncodingStateLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-saveEncodingState',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const saveMetadataLogGroup = new logs.CfnLogGroup(this, 'SaveMetadataLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-saveMetadata',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const savePublishingStateLogGroup = new logs.CfnLogGroup(this, 'SavePublishingStateLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-savePublishingState',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const saveTtsLogGroup = new logs.CfnLogGroup(this, 'SaveTtsLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-saveTts',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const serverlessDeploymentBucket = new s3.CfnBucket(this, 'ServerlessDeploymentBucket', {
      bucketEncryption: {
        serverSideEncryptionConfiguration: [
          {
            serverSideEncryptionByDefault: {
              sseAlgorithm: 'AES256',
            },
          },
        ],
      },
      publicAccessBlockConfiguration: {
        blockPublicAcls: true,
        blockPublicPolicy: true,
        ignorePublicAcls: true,
        restrictPublicBuckets: true,
      },
      accelerateConfiguration: {
        accelerationStatus: 'Enabled',
      },
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const statusNotificationsLogGroup = new logs.CfnLogGroup(this, 'StatusNotificationsLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-statusNotifications',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const syncAssetsLogGroup = new logs.CfnLogGroup(this, 'SyncAssetsLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-syncAssets',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const thumbstripGeneratorLogGroup = new logs.CfnLogGroup(this, 'ThumbstripGeneratorLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-thumbstripGenerator',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const verifyHlsStreamsLogGroup = new logs.CfnLogGroup(this, 'VerifyHlsStreamsLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-verifyHlsStreams',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoEncodeStateV2 = new dynamodb.CfnTable(this, 'VideoEncodeStateV2', {
      tableName: 'video-encode-state-v2-nonprod',
      attributeDefinitions: [
        {
          attributeName: 'guid',
          attributeType: 'S',
        },
        {
          attributeName: 'SK',
          attributeType: 'S',
        },
        {
          attributeName: 'externalLookupId',
          attributeType: 'S',
        },
        {
          attributeName: 'draftId',
          attributeType: 'S',
        },
        {
          attributeName: 'startedTimestamp',
          attributeType: 'S',
        },
        {
          attributeName: 'startedDate',
          attributeType: 'S',
        },
      ],
      keySchema: [
        {
          attributeName: 'guid',
          keyType: 'HASH',
        },
        {
          attributeName: 'SK',
          keyType: 'RANGE',
        },
      ],
      globalSecondaryIndexes: [
        {
          indexName: 'externalLookupId-index',
          keySchema: [
            {
              attributeName: 'externalLookupId',
              keyType: 'HASH',
            },
          ],
          projection: {
            projectionType: 'KEYS_ONLY',
          },
        },
        {
          indexName: 'draftId-index',
          keySchema: [
            {
              attributeName: 'draftId',
              keyType: 'HASH',
            },
            {
              attributeName: 'SK',
              keyType: 'RANGE',
            },
          ],
          projection: {
            projectionType: 'ALL',
          },
        },
        {
          indexName: 'most-recent-index',
          keySchema: [
            {
              attributeName: 'startedDate',
              keyType: 'HASH',
            },
            {
              attributeName: 'startedTimestamp',
              keyType: 'RANGE',
            },
          ],
          projection: {
            projectionType: 'ALL',
          },
        },
      ],
      billingMode: 'PAY_PER_REQUEST',
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: isProd ? true : false,
      },
      streamSpecification: {
        streamViewType: 'NEW_AND_OLD_IMAGES',
      },
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });
    videoEncodeStateV2.cfnOptions.deletionPolicy = cdk.CfnDeletionPolicy.RETAIN;

    const videoPublisherAllessehQueue = new sqs.CfnQueue(this, 'VideoPublisherAllessehQueue', {
      queueName: 'video-publisher-allesseh-queue-nonprod',
      visibilityTimeout: 360,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherAppSyncLoggingRole = new iam.CfnRole(this, 'VideoPublisherAppSyncLoggingRole', {
      roleName: 'video-publisher-appsync-cloudwatch-logs',
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      managedPolicyArns: [
        'arn:aws:iam::aws:policy/service-role/AWSAppSyncPushToCloudWatchLogs',
      ],
    });

    const videoPublisherBucket = new s3.CfnBucket(this, 'VideoPublisherBucket', {
      bucketName: 'djsp-video-publisher-drop-nonprod',
      corsConfiguration: {
        corsRules: [
          {
            allowedHeaders: [
              'Content-*',
              'Authorization',
              '*',
            ],
            allowedMethods: [
              'GET',
              'POST',
              'PUT',
            ],
            allowedOrigins: [
              '*',
            ],
            exposedHeaders: [
              'ETag',
            ],
            maxAge: 3000,
          },
        ],
      },
      lifecycleConfiguration: {
        rules: [
          {
            expirationInDays: 14,
            abortIncompleteMultipartUpload: {
              daysAfterInitiation: 1,
            },
            status: 'Enabled',
          },
        ],
      },
      loggingConfiguration: {
        destinationBucketName: 'djsp-connonprodshdsvc-logs',
        logFilePrefix: 's3-djsp-video-publisher-drop-nonprod-logs/',
      },
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherCapiOutputBucket = new s3.CfnBucket(this, 'VideoPublisherCapiOutputBucket', {
      bucketName: 'djsp-video-publisher-capi-output-nonprod',
      accessControl: 'Private',
      publicAccessBlockConfiguration: {
        blockPublicAcls: true,
        blockPublicPolicy: true,
        ignorePublicAcls: true,
        restrictPublicBuckets: true,
      },
      lifecycleConfiguration: {
        rules: [
          {
            expirationInDays: 90,
            status: 'Enabled',
          },
        ],
      },
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });
    videoPublisherCapiOutputBucket.cfnOptions.deletionPolicy = cdk.CfnDeletionPolicy.RETAIN;

    const videoPublisherCopyStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherCopyStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-copy-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherDeleteMediaStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherDeleteMediaStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-delete-media-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherDraftsStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherDraftsStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-drafts-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherEncoderStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherEncoderStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-encoder-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherMediaConvertRole = new iam.CfnRole(this, 'VideoPublisherMediaConvertRole', {
      roleName: 'video-publisher-media-convert-role-nonprod',
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'mediaconvert.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'main',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  's3:PutObject',
                ],
                Resource: [
                  'arn:aws:s3:::djsp-videostore-nonprod/*',
                ],
              },
            ],
          },
        },
      ],
    });

    const videoPublisherProcessLiveEventStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherProcessLiveEventStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-process-live-event-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherPublishDraftsStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherPublishDraftsStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-publish-drafts-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherPublishTtsStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherPublishTtsStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-publish-tts-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherRepublishStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherRepublishStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-republish-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherStateMachineLogGroup = new logs.CfnLogGroup(this, 'VideoPublisherStateMachineLogGroup', {
      logGroupName: '/aws/step-function/video-publisher-nonprod',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const videoPublisherStateMachineRole = new iam.CfnRole(this, 'VideoPublisherStateMachineRole', {
      roleName: 'video-publisher-state-machine-role-nonprod',
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'states.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'main',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'events:PutTargets',
                  'events:PutRule',
                  'events:DescribeRule',
                ],
                Resource: [
                  'arn:aws:events:us-east-1:827737064932:rule/StepFunctionsGetEventsForStepFunctionsExecutionRule',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'lambda:InvokeFunction',
                ],
                Resource: [
                  'arn:aws:lambda:us-east-1:827737064932:function:video-publisher-nonprod-*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'logs:CreateLogDelivery',
                  'logs:GetLogDelivery',
                  'logs:UpdateLogDelivery',
                  'logs:DeleteLogDelivery',
                  'logs:ListLogDeliveries',
                  'logs:PutResourcePolicy',
                  'logs:DescribeResourcePolicies',
                  'logs:DescribeLogGroups',
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                ],
                Resource: [
                  '*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'states:StartExecution',
                  'states:DescribeExecution',
                  'states:StopExecution',
                ],
                Resource: [
                  'arn:aws:states:us-east-1:827737064932:stateMachine:video-publisher-*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  's3:GetObject',
                  's3:DeleteObject',
                ],
                Resource: [
                  'arn:aws:s3:::djsp-video-publisher-drop-nonprod',
                  'arn:aws:s3:::djsp-video-publisher-drop-nonprod/*',
                ],
              },
            ],
          },
        },
      ],
    });

    const zencoderNotifyLogGroup = new logs.CfnLogGroup(this, 'ZencoderNotifyLogGroup', {
      logGroupName: '/aws/lambda/video-publisher-nonprod-zencoderNotify',
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const apiGatewayResourceApi = new apigateway.CfnResource(this, 'ApiGatewayResourceApi', {
      parentId: apiGatewayRestApi.attrRootResourceId,
      pathPart: 'api',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceNotify = new apigateway.CfnResource(this, 'ApiGatewayResourceNotify', {
      parentId: apiGatewayRestApi.attrRootResourceId,
      pathPart: 'notify',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayVideopublisherRequestValidator = new apigateway.CfnRequestValidator(this, 'ApiGatewayVideopublisherRequestValidator', {
      restApiId: apiGatewayRestApi.ref,
      validateRequestBody: true,
      validateRequestParameters: true,
      name: 'video-publisher-nonprod | Validate request body and querystring parameters',
    });

    const ffmpegLambdaLayer = new lambda.CfnLayerVersion(this, 'FfmpegLambdaLayer', {
      content: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1750211683803-2025-06-18T01:54:43.803Z/ffmpeg.zip',
      },
      layerName: 'ffmpeg',
    });

    const graphQlApi = new appsync.CfnGraphQLApi(this, 'GraphQlApi', {
      name: 'VideoPublisher',
      xrayEnabled: false,
      authenticationType: 'AWS_IAM',
      logConfig: {
        cloudWatchLogsRoleArn: graphQlApiLogGroupRole.attrArn,
        fieldLogLevel: 'ERROR',
        excludeVerboseContent: true,
      },
    });

    const graphQlDomainName = new appsync.CfnDomainName(this, 'GraphQlDomainName', {
      certificateArn: graphQlDomainCertificate.ref,
      domainName: 'video-publisher.graphql.dev.shdsvc.dowjones.io',
    });
    graphQlDomainName.cfnOptions.deletionPolicy = cdk.CfnDeletionPolicy.DELETE;

    const serverlessDeploymentBucketPolicy = new s3.CfnBucketPolicy(this, 'ServerlessDeploymentBucketPolicy', {
      bucket: serverlessDeploymentBucket.ref,
      policyDocument: {
        Statement: [
          {
            Action: 's3:*',
            Effect: 'Deny',
            Principal: '*',
            Resource: [
              [
                'arn:',
                this.partition,
                ':s3:::',
                serverlessDeploymentBucket.ref,
                '/*',
              ].join(''),
              [
                'arn:',
                this.partition,
                ':s3:::',
                serverlessDeploymentBucket.ref,
              ].join(''),
            ],
            Condition: {
              Bool: {
                'aws:SecureTransport': false,
              },
            },
          },
        ],
      },
    });

    const videoPublisherAllessehDraftsSubscription = new sns.CfnSubscription(this, 'VideoPublisherAllessehDraftsSubscription', {
      topicArn: 'arn:aws:sns:us-east-1:912118786750:allesseh-dev-downstream-notification-publisher',
      endpoint: videoPublisherAllessehQueue.attrArn,
      protocol: 'sqs',
      rawMessageDelivery: true,
      filterPolicy: {
        EventType: [
          {
            'anything-but': 'Delete',
          },
        ],
        ContentType: [
          'audio',
          'podcast',
          'video',
        ],
      },
    });

    const videoPublisherAllessehSqsPolicy = new sqs.CfnQueuePolicy(this, 'VideoPublisherAllessehSqsPolicy', {
      policyDocument: {
        Id: 'VideoPublisherAllessehSqsPolicy',
        Statement: [
          {
            Effect: 'Allow',
            Principal: '*',
            Action: 'sqs:SendMessage',
            Resource: videoPublisherAllessehQueue.attrArn,
            Condition: {
              ArnEquals: {
                'aws:SourceArn': 'arn:aws:sns:us-east-1:912118786750:allesseh-dev-downstream-notification-content',
              },
            },
          },
          {
            Effect: 'Allow',
            Principal: '*',
            Action: 'sqs:SendMessage',
            Resource: videoPublisherAllessehQueue.attrArn,
            Condition: {
              ArnEquals: {
                'aws:SourceArn': 'arn:aws:sns:us-east-1:912118786750:allesseh-dev-downstream-notification-publisher',
              },
            },
          },
        ],
      },
      queues: [
        videoPublisherAllessehQueue.ref,
      ],
    });

    const videoPublisherAllessehSubscription = new sns.CfnSubscription(this, 'VideoPublisherAllessehSubscription', {
      topicArn: 'arn:aws:sns:us-east-1:912118786750:allesseh-dev-downstream-notification-content',
      endpoint: videoPublisherAllessehQueue.attrArn,
      protocol: 'sqs',
      rawMessageDelivery: true,
      filterPolicy: {
        EventType: [
          {
            'anything-but': 'Delete',
          },
        ],
        ContentType: [
          'audio',
          'podcast',
          'video',
          'article',
        ],
      },
    });

    const apiGatewayResourceApiV1 = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1', {
      parentId: apiGatewayResourceApi.ref,
      pathPart: 'v1',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceNotifyPubedit = new apigateway.CfnResource(this, 'ApiGatewayResourceNotifyPubedit', {
      parentId: apiGatewayResourceNotify.ref,
      pathPart: 'pubedit',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceNotifyZencoder = new apigateway.CfnResource(this, 'ApiGatewayResourceNotifyZencoder', {
      parentId: apiGatewayResourceNotify.ref,
      pathPart: 'zencoder',
      restApiId: apiGatewayRestApi.ref,
    });

    const graphQlApiLogGroup = new logs.CfnLogGroup(this, 'GraphQlApiLogGroup', {
      logGroupName: [
        '/aws/appsync/apis',
        graphQlApi.attrApiId,
      ].join('/'),
      retentionInDays: 90,
      tags: [
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
    });

    const graphQlDomainAssociation = new appsync.CfnDomainNameApiAssociation(this, 'GraphQlDomainAssociation', {
      apiId: graphQlApi.attrApiId,
      domainName: 'video-publisher.graphql.dev.shdsvc.dowjones.io',
    });
    graphQlDomainAssociation.cfnOptions.deletionPolicy = cdk.CfnDeletionPolicy.DELETE;
    graphQlDomainAssociation.addDependency(graphQlDomainName);

    const graphQlDomainRoute53Record = new route53.CfnRecordSet(this, 'GraphQlDomainRoute53Record', {
      hostedZoneId: 'ZEKZKC647IUUQ',
      name: 'video-publisher.graphql.dev.shdsvc.dowjones.io',
      type: 'A',
      aliasTarget: {
        hostedZoneId: graphQlDomainName.attrHostedZoneId,
        dnsName: graphQlDomainName.attrAppSyncDomainName,
        evaluateTargetHealth: false,
      },
    });
    graphQlDomainRoute53Record.cfnOptions.deletionPolicy = cdk.CfnDeletionPolicy.DELETE;

    const graphQlDsVideoEncodeStateTable = new appsync.CfnDataSource(this, 'GraphQlDsVideoEncodeStateTable', {
      apiId: graphQlApi.attrApiId,
      name: 'VideoEncodeStateTable',
      description: 'Encode state table',
      type: 'AMAZON_DYNAMODB',
      dynamoDbConfig: {
        awsRegion: this.region,
        tableName: videoEncodeStateV2.ref,
        useCallerCredentials: false,
      },
      serviceRoleArn: graphQlDsVideoEncodeStateTableRole.attrArn,
    });

    const graphQlSchema = new appsync.CfnGraphQLSchema(this, 'GraphQlSchema', {
      definition: 'schema {\n    query: Query\n    mutation: Mutation\n    subscription: Subscription\n}\n\ntype ClipEncoding {\n    bitrate: Int\n    codec: String\n    format: String\n    frame_rate: Float\n    height: Int\n    mp4_profile: String\n    suffix: String\n    type: String # This is here for legacy reasons. It shouldn\'t be used moving forward\n    width: Int\n}\n\nenum EncodingFileType {\n    video\n    image\n    audio\n    captions\n}\n\nenum VideoType {\n    Standard\n    Square\n    Vertical\n}\n\n# When adding new fields, add them to the mutation in the status-notification lambda\ntype Asset {\n    allessehEncodings: [ClipEncoding!]\n    datePath: String\n    destinationBucket: String\n    destinationKey: AWSJSON\n    destinationKeyPrefix: String\n    encoderName: String\n    encoderMetadata: AWSJSON\n    encoderVersion: Int\n    executionId: String\n    executionInput: AWSJSON\n    externalLookupId: String\n    filename: String\n    fileType: EncodingFileType\n    finishedTimestamp: AWSDateTime\n    guid: ID!\n    id: ID!\n    isDeleted: Boolean\n    lastError: AWSJSON\n    mediaInfo: AWSJSON\n    revision: Int\n    SK: String!\n    startedDate: String\n    startedTimestamp: AWSDateTime\n    status: Status\n    sourceBucket: String\n    sourceKey: String\n    taskToken: String\n    traceId: String\n    updatedTimestamp: AWSDateTime\n    username: String\n    videoType: VideoType\n    details(types: [String] = []): [AssetDetail!]\n}\n\ninput AssetInput {\n    allessehEncodings: AWSJSON\n    datePath: String\n    destinationBucket: String\n    destinationKey: AWSJSON\n    encoderName: String\n    encoderMetadata: AWSJSON\n    encoderVersion: Int\n    executionId: String\n    executionInput: AWSJSON\n    externalLookupId: String\n    filename: String\n    fileType: EncodingFileType\n    finishedTimestamp: AWSDateTime\n    guid: ID!\n    id: ID!\n    isDeleted: Boolean\n    lastError: AWSJSON\n    mediaInfo: AWSJSON\n    revision: Int!\n    startedTimestamp: AWSDateTime\n    status: Status\n    sourceBucket: String\n    sourceKey: String\n    taskToken: String\n    traceId: String\n    updatedTimestamp: AWSDateTime\n    username: String\n}\n\ntype AssetDetail {\n    assetID: ID!\n    destinationBucket: String\n    destinationKey: AWSJSON\n    executionId: String\n    executionInput: AWSJSON\n    externalLookupId: String\n    finishedTimestamp: AWSDateTime\n    guid: ID!\n    isDeleted: Boolean\n    lastError: AWSJSON\n    metadata: AWSJSON\n    revision: Int!\n    SK: String!\n    sourceBucket: String\n    sourceKey: String\n    startedDate: String\n    startedTimestamp: AWSDateTime\n    status: Status\n    taskToken: String\n    traceId: String\n    type: String!\n    updatedTimestamp: AWSDateTime\n    username: String\n}\n\ninput AssetDetailInput {\n    assetID: ID!\n    destinationBucket: String\n    destinationKey: AWSJSON\n    executionId: String\n    executionInput: AWSJSON\n    externalLookupId: String\n    finishedTimestamp: AWSDateTime\n    guid: ID!\n    isDeleted: Boolean\n    lastError: AWSJSON\n    metadata: AWSJSON\n    revision: Int!\n    SK: String\n    sourceBucket: String\n    sourceKey: String\n    startedDate: String\n    startedTimestamp: AWSDateTime\n    status: Status\n    taskToken: String\n    traceId: String\n    type: String!\n    updatedTimestamp: AWSDateTime\n}\n\n# When adding new fields, add them to the mutation in the status-notification lambda\ntype PublishingState {\n    creator: String\n    diff: AWSJSON\n    draftId: ID\n    executionId: String\n    executionInput: AWSJSON\n    externalLookupId: String\n    finishedTimestamp: AWSDateTime\n    guid: ID!\n    isDeleted: Boolean\n    isDraft: Boolean\n    isLive: Boolean\n    lastError: AWSJSON\n    SK: String!\n    startedDate: String\n    startedTimestamp: AWSDateTime\n    status: Status\n    taskToken: String\n    traceId: String\n    updatedTimestamp: AWSDateTime\n    username: String\n}\n\nunion State = Asset | PublishingState\n\ntype PaginatedState {\n    items: [State]!\n    nextToken: String\n}\n\ninput LatestAssetsOptions {\n    includeLegacy: Boolean\n}\n\nenum SORT_ORDER {\n    ASC\n    DESC\n}\n\nenum Status {\n    started\n    finished\n    failed\n}\n\ntype Query {\n    # Gets all revisions (excludes REV#0#) by fileType\n    allAssetRevisions(guid: ID!, fileType: [EncodingFileType!] = []): [Asset]\n    # Gets a specific asset revision\n    asset(guid: ID!, assetID: ID!, revision: Int): Asset\n    # Gets a specific asset detail record for a specific asset revision\n    assetDetail(guid: ID!, sk: String!): AssetDetail\n    # Gets a detail record by externalLookupId\n    assetDetailByExternalId(externalLookupId: String!): AssetDetail\n    # Gets all detail records for a specific asset\n    assetDetails(guid: ID!, assetID: ID!, revision: Int!, types: [String] = []): [AssetDetail]\n    # Gets all asset data by guid\n    assets(guid: ID!): [Asset]\n    # Gets all draft state records\n    draftState(guid: ID!, limit: Int, orderBy: SORT_ORDER): [PublishingState]\n    # Gets the REV#0# asset record\n    latestAssets(\n        id: ID\n        externalLookupId: String\n        fileType: [EncodingFileType!] = []\n        options: LatestAssetsOptions\n    ): [Asset]\n    # Gets the latest asset detail record\n    latestAssetDetail(guid: ID, type: String): AssetDetail\n    # Gets akk live state records\n    liveState(guid: ID!, limit: Int, orderBy: SORT_ORDER): [PublishingState]\n    # Gets the most recent state by date (Ex. 2021-11-15)\n    mostRecent(date: String!, nextToken: String, orderBy: SORT_ORDER): PaginatedState\n    # Gets all publishing state records\n    publishingState(guid: ID!, limit: Int, orderBy: SORT_ORDER): [PublishingState]\n}\n\ntype Mutation {\n    notifyAssetStatusChange(guid: ID!, assetID: ID!, revision: Int!): Asset\n    notifyAssetDetailStatusChange(guid: ID!, sk: String!): AssetDetail\n    notifyStateStatusChange(guid: ID!, sk: ID!): PublishingState\n    saveAssetState(asset: AssetInput!): String\n    saveAssetDetailState(assetDetail: AssetDetailInput!): String\n}\n\ntype Subscription {\n    assetStatusChanged(guid: ID, id: ID, revision: Int): Asset @aws_subscribe(mutations: [\"notifyAssetStatusChange\"])\n    assetDetailStatusChanged(guid: ID, assetID: ID, revision: Int, type: String): AssetDetail\n        @aws_subscribe(mutations: [\"notifyAssetDetailStatusChange\"])\n    publishingStatusChanged(guid: ID): PublishingState @aws_subscribe(mutations: [\"notifyStateStatusChange\"])\n}\n',
      apiId: graphQlApi.attrApiId,
    });

    const videoPublisherAppSyncFullPolicy = new iam.CfnManagedPolicy(this, 'VideoPublisherAppSyncFullPolicy', {
      managedPolicyName: `VideoPublisherAppSync-Full-nonprod-${this.region}`,
      policyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Action: [
              'appsync:GraphQL',
            ],
            Resource: [
              `arn:aws:appsync:${this.region}:${this.account}:apis/${graphQlApi.attrApiId}/types/*/fields/*`,
            ],
          },
        ],
      },
    });

    const videoPublisherAppSyncReadOnlyPolicy = new iam.CfnManagedPolicy(this, 'VideoPublisherAppSyncReadOnlyPolicy', {
      managedPolicyName: `VideoPublisherAppSync-ReadOnly-nonprod-${this.region}`,
      policyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Action: [
              'appsync:GraphQL',
            ],
            Resource: [
              `arn:aws:appsync:${this.region}:${this.account}:apis/${graphQlApi.attrApiId}/types/Asset/fields/*`,
              `arn:aws:appsync:${this.region}:${this.account}:apis/${graphQlApi.attrApiId}/types/PublishingState/fields/*`,
              `arn:aws:appsync:${this.region}:${this.account}:apis/${graphQlApi.attrApiId}/types/Query/fields/*`,
              `arn:aws:appsync:${this.region}:${this.account}:apis/${graphQlApi.attrApiId}/types/Subscription/fields/*`,
            ],
          },
        ],
      },
    });

    const apiGatewayResourceApiV1Assets = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1Assets', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'assets',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1Copy = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1Copy', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'copy',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1Encode = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1Encode', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'encode',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1Media = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1Media', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'media',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1ProcessDashliveDashevent = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1ProcessDashliveDashevent', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'process-live-event',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1Publish = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1Publish', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'publish',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1PublishDashdraft = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1PublishDashdraft', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'publish-draft',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1PublishDashtts = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1PublishDashtts', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'publish-tts',
      restApiId: apiGatewayRestApi.ref,
    });

    const apiGatewayResourceApiV1SaveDashdraft = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1SaveDashdraft', {
      parentId: apiGatewayResourceApiV1.ref,
      pathPart: 'save-draft',
      restApiId: apiGatewayRestApi.ref,
    });

    const graphQlApiLogGroupPolicy = new iam.CfnPolicy(this, 'GraphQlApiLogGroupPolicy', {
      policyName: 'GraphQlApiLogGroupPolicy',
      roles: [
        graphQlApiLogGroupRole.ref,
      ],
      policyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Action: [
              'logs:CreateLogGroup',
              'logs:CreateLogStream',
              'logs:PutLogEvents',
            ],
            Resource: [
              graphQlApiLogGroup.attrArn,
            ],
          },
        ],
      },
    });

    const graphQlFunctionConfigurationQueryassetDetailByExternalId0 = new appsync.CfnFunctionConfiguration(this, 'GraphQlFunctionConfigurationQueryassetDetailByExternalId0', {
      apiId: graphQlApi.attrApiId,
      name: 'Query_assetDetailByExternalId_0',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
      functionVersion: '2018-05-29',
      code: '// src/resolvers/query-by-external-id.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/query-by-external-id.ts\nfunction request(ctx) {\n  const { externalLookupId } = ctx.arguments;\n  return ddb.query({\n    index: \"externalLookupId-index\",\n    limit: 1,\n    query: {\n      externalLookupId: { eq: externalLookupId }\n    }\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result?.items?.[0] ?? {};\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9xdWVyeS1ieS1leHRlcm5hbC1pZC50cyIsICJzcmMvcmVzb2x2ZXJzL3V0aWwudHMiXSwKICAibWFwcGluZ3MiOiAiO0FBQ0EsWUFBWSxTQUFTOzs7QUNEckIsU0FBa0IsWUFBWTtBQUV2QixTQUFTLFdBQVcsS0FBYztBQUNyQyxRQUFNLEVBQUUsT0FBTyxPQUFPLElBQUk7QUFDMUIsTUFBSSxPQUFPO0FBQ1AsU0FBSyxNQUFNLE1BQU0sU0FBUyxNQUFNLE1BQU0sTUFBTTtBQUFBLEVBQ2hEO0FBQ0o7OztBREZPLFNBQVMsUUFBUSxLQUFnRDtBQUNwRSxRQUFNLEVBQUUsaUJBQWlCLElBQUksSUFBSTtBQUNqQyxTQUFXLFVBQU07QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNILGtCQUFrQixFQUFFLElBQUksaUJBQWlCO0FBQUEsSUFDN0M7QUFBQSxFQUNKLENBQUM7QUFDTDtBQUVPLElBQU0sV0FBVyxDQUFDLFFBQWlCO0FBQ3RDLGFBQVcsR0FBRztBQUNkLFNBQU8sSUFBSSxRQUFRLFFBQVEsQ0FBQyxLQUFLLENBQUM7QUFDdEM7IiwKICAibmFtZXMiOiBbXQp9Cg==\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
    });

    const graphQlFunctionConfigurationQueryassetDetailByExternalId1 = new appsync.CfnFunctionConfiguration(this, 'GraphQlFunctionConfigurationQueryassetDetailByExternalId1', {
      apiId: graphQlApi.attrApiId,
      name: 'Query_assetDetailByExternalId_1',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
      functionVersion: '2018-05-29',
      code: '// src/resolvers/query-by-key.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/query-by-key.ts\nfunction request(ctx) {\n  const { guid, SK } = ctx.prev.result;\n  return ddb.get({\n    key: { guid, SK }\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result;\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9xdWVyeS1ieS1rZXkudHMiLCAic3JjL3Jlc29sdmVycy91dGlsLnRzIl0sCiAgIm1hcHBpbmdzIjogIjtBQUNBLFlBQVksU0FBUzs7O0FDRHJCLFNBQWtCLFlBQVk7QUFFdkIsU0FBUyxXQUFXLEtBQWM7QUFDckMsUUFBTSxFQUFFLE9BQU8sT0FBTyxJQUFJO0FBQzFCLE1BQUksT0FBTztBQUNQLFNBQUssTUFBTSxNQUFNLFNBQVMsTUFBTSxNQUFNLE1BQU07QUFBQSxFQUNoRDtBQUNKOzs7QURGTyxTQUFTLFFBQVEsS0FBZ0Q7QUFDcEUsUUFBTSxFQUFFLE1BQU0sR0FBRyxJQUFJLElBQUksS0FBSztBQUM5QixTQUFXLFFBQUk7QUFBQSxJQUNYLEtBQUssRUFBRSxNQUFNLEdBQUc7QUFBQSxFQUNwQixDQUFDO0FBQ0w7QUFFTyxJQUFNLFdBQVcsQ0FBQyxRQUFpQjtBQUN0QyxhQUFXLEdBQUc7QUFDZCxTQUFPLElBQUk7QUFDZjsiLAogICJuYW1lcyI6IFtdCn0K\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
    });

    const graphQlResolverAssetdetails = new appsync.CfnResolver(this, 'GraphQlResolverAssetdetails', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Asset',
      fieldName: 'details',
      code: '// src/resolvers/get-asset-details.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/get-asset-details.ts\nfunction request(ctx) {\n  const { guid, assetID, id, revision, types } = Object.assign({}, ctx.arguments, ctx.source);\n  return ddb.query({\n    query: {\n      guid: { eq: guid },\n      SK: { beginsWith: `ASSET_DETAIL#REV#${revision}#ASSET#${assetID ?? id}#` }\n    },\n    filter: types && types.length > 0 ? { type: { in: types } } : void 0,\n    scanIndexForward: false\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result.items;\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9nZXQtYXNzZXQtZGV0YWlscy50cyIsICJzcmMvcmVzb2x2ZXJzL3V0aWwudHMiXSwKICAibWFwcGluZ3MiOiAiO0FBQ0EsWUFBWSxTQUFTOzs7QUNEckIsU0FBa0IsWUFBWTtBQUV2QixTQUFTLFdBQVcsS0FBYztBQUNyQyxRQUFNLEVBQUUsT0FBTyxPQUFPLElBQUk7QUFDMUIsTUFBSSxPQUFPO0FBQ1AsU0FBSyxNQUFNLE1BQU0sU0FBUyxNQUFNLE1BQU0sTUFBTTtBQUFBLEVBQ2hEO0FBQ0o7OztBREZPLFNBQVMsUUFBUSxLQUFxQztBQUN6RCxRQUFNLEVBQUUsTUFBTSxTQUFTLElBQUksVUFBVSxNQUFNLElBQUksT0FBTyxPQUFPLENBQUMsR0FBRyxJQUFJLFdBQVcsSUFBSSxNQUFNO0FBQzFGLFNBQVcsVUFBbUI7QUFBQSxJQUMxQixPQUFPO0FBQUEsTUFDSCxNQUFNLEVBQUUsSUFBSSxLQUFLO0FBQUEsTUFDakIsSUFBSSxFQUFFLFlBQVksb0JBQW9CLGtCQUFrQixXQUFXLE1BQU07QUFBQSxJQUM3RTtBQUFBLElBQ0EsUUFBUSxTQUFTLE1BQU0sU0FBUyxJQUFJLEVBQUUsTUFBTSxFQUFFLElBQUksTUFBTSxFQUFFLElBQUk7QUFBQSxJQUM5RCxrQkFBa0I7QUFBQSxFQUN0QixDQUFDO0FBQ0w7QUFFTyxJQUFNLFdBQVcsQ0FBQyxRQUFpQjtBQUN0QyxhQUFXLEdBQUc7QUFDZCxTQUFPLElBQUksT0FBTztBQUN0QjsiLAogICJuYW1lcyI6IFtdCn0K\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverAssetdetails.addDependency(graphQlSchema);

    const graphQlResolverMutationnotifyAssetDetailStatusChange = new appsync.CfnResolver(this, 'GraphQlResolverMutationnotifyAssetDetailStatusChange', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Mutation',
      fieldName: 'notifyAssetDetailStatusChange',
      code: '// src/resolvers/get-asset-detail.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/get-asset-detail.ts\nfunction request(ctx) {\n  const { guid, sk } = ctx.arguments;\n  return ddb.get({\n    key: { guid, SK: sk }\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result;\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9nZXQtYXNzZXQtZGV0YWlsLnRzIiwgInNyYy9yZXNvbHZlcnMvdXRpbC50cyJdLAogICJtYXBwaW5ncyI6ICI7QUFDQSxZQUFZLFNBQVM7OztBQ0RyQixTQUFrQixZQUFZO0FBRXZCLFNBQVMsV0FBVyxLQUFjO0FBQ3JDLFFBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSTtBQUMxQixNQUFJLE9BQU87QUFDUCxTQUFLLE1BQU0sTUFBTSxTQUFTLE1BQU0sTUFBTSxNQUFNO0FBQUEsRUFDaEQ7QUFDSjs7O0FERk8sU0FBUyxRQUFRLEtBQW9DO0FBQ3hELFFBQU0sRUFBRSxNQUFNLEdBQUcsSUFBSSxJQUFJO0FBQ3pCLFNBQVcsUUFBaUI7QUFBQSxJQUN4QixLQUFLLEVBQUUsTUFBTSxJQUFJLEdBQUc7QUFBQSxFQUN4QixDQUFDO0FBQ0w7QUFFTyxJQUFNLFdBQVcsQ0FBQyxRQUFpQjtBQUN0QyxhQUFXLEdBQUc7QUFDZCxTQUFPLElBQUk7QUFDZjsiLAogICJuYW1lcyI6IFtdCn0K\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverMutationnotifyAssetDetailStatusChange.addDependency(graphQlSchema);

    const graphQlResolverMutationnotifyAssetStatusChange = new appsync.CfnResolver(this, 'GraphQlResolverMutationnotifyAssetStatusChange', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Mutation',
      fieldName: 'notifyAssetStatusChange',
      requestMappingTemplate: '{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"GetItem\",\n    \"key\" : {\n        \"guid\" : $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n        \"SK\": $util.dynamodb.toDynamoDBJson(\"REV#${context.arguments.revision}#ASSET#${context.arguments.assetID}\")\n    }\n}\n',
      responseMappingTemplate: '$utils.toJson($context.result)\n',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverMutationnotifyAssetStatusChange.addDependency(graphQlSchema);

    const graphQlResolverMutationnotifyStateStatusChange = new appsync.CfnResolver(this, 'GraphQlResolverMutationnotifyStateStatusChange', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Mutation',
      fieldName: 'notifyStateStatusChange',
      requestMappingTemplate: '{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"GetItem\",\n    \"key\" : {\n        \"guid\" : $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n        \"SK\": $util.dynamodb.toDynamoDBJson($context.arguments.sk)\n    }\n}',
      responseMappingTemplate: '$util.qr($context.result.put(\"isDraft\", $context.result.SK.startsWith(\"DRAFT\")))\n$utils.toJson($context.result)',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverMutationnotifyStateStatusChange.addDependency(graphQlSchema);

    const graphQlResolverPublishingStatecreator = new appsync.CfnResolver(this, 'GraphQlResolverPublishingStatecreator', {
      apiId: graphQlApi.attrApiId,
      typeName: 'PublishingState',
      fieldName: 'creator',
      requestMappingTemplate: '#if($context.source.isDraft)\n    #set($SK = \"DRAFT#PUBLISH_STATE#REV#\")\n#else\n    #set($SK = \"PUBLISH_STATE#REV#\")\n#end\n\n{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"Query\",\n    \"query\" : {\n        \"expression\" : \"guid = :guid and begins_with(SK, :sk)\",\n        \"expressionValues\" : {\n            \":guid\": $util.dynamodb.toDynamoDBJson($context.source.guid),\n            \":sk\" : $util.dynamodb.toDynamoDBJson($SK)\n        }\n    },\n    \"limit\": 1\n}\n',
      responseMappingTemplate: '$utils.toJson($context.result.items[0].username)\n',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverPublishingStatecreator.addDependency(graphQlSchema);

    const graphQlResolverQueryasset = new appsync.CfnResolver(this, 'GraphQlResolverQueryasset', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'asset',
      requestMappingTemplate: '#set($revision = $util.defaultIfNull($context.arguments.revision, 0))\n\n{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"GetItem\",\n    \"key\" : {\n        \"guid\" : $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n        \"SK\": $util.dynamodb.toDynamoDBJson(\"REV#${revision}#ASSET#${context.arguments.assetID}\")\n    }\n}',
      responseMappingTemplate: '$utils.toJson($context.result)\n',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQueryasset.addDependency(graphQlSchema);

    const graphQlResolverQueryassetDetail = new appsync.CfnResolver(this, 'GraphQlResolverQueryassetDetail', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'assetDetail',
      code: '// src/resolvers/get-asset-detail.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/get-asset-detail.ts\nfunction request(ctx) {\n  const { guid, sk } = ctx.arguments;\n  return ddb.get({\n    key: { guid, SK: sk }\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result;\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9nZXQtYXNzZXQtZGV0YWlsLnRzIiwgInNyYy9yZXNvbHZlcnMvdXRpbC50cyJdLAogICJtYXBwaW5ncyI6ICI7QUFDQSxZQUFZLFNBQVM7OztBQ0RyQixTQUFrQixZQUFZO0FBRXZCLFNBQVMsV0FBVyxLQUFjO0FBQ3JDLFFBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSTtBQUMxQixNQUFJLE9BQU87QUFDUCxTQUFLLE1BQU0sTUFBTSxTQUFTLE1BQU0sTUFBTSxNQUFNO0FBQUEsRUFDaEQ7QUFDSjs7O0FERk8sU0FBUyxRQUFRLEtBQW9DO0FBQ3hELFFBQU0sRUFBRSxNQUFNLEdBQUcsSUFBSSxJQUFJO0FBQ3pCLFNBQVcsUUFBaUI7QUFBQSxJQUN4QixLQUFLLEVBQUUsTUFBTSxJQUFJLEdBQUc7QUFBQSxFQUN4QixDQUFDO0FBQ0w7QUFFTyxJQUFNLFdBQVcsQ0FBQyxRQUFpQjtBQUN0QyxhQUFXLEdBQUc7QUFDZCxTQUFPLElBQUk7QUFDZjsiLAogICJuYW1lcyI6IFtdCn0K\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQueryassetDetail.addDependency(graphQlSchema);

    const graphQlResolverQueryassetDetails = new appsync.CfnResolver(this, 'GraphQlResolverQueryassetDetails', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'assetDetails',
      code: '// src/resolvers/get-asset-details.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/get-asset-details.ts\nfunction request(ctx) {\n  const { guid, assetID, id, revision, types } = Object.assign({}, ctx.arguments, ctx.source);\n  return ddb.query({\n    query: {\n      guid: { eq: guid },\n      SK: { beginsWith: `ASSET_DETAIL#REV#${revision}#ASSET#${assetID ?? id}#` }\n    },\n    filter: types && types.length > 0 ? { type: { in: types } } : void 0,\n    scanIndexForward: false\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result.items;\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9nZXQtYXNzZXQtZGV0YWlscy50cyIsICJzcmMvcmVzb2x2ZXJzL3V0aWwudHMiXSwKICAibWFwcGluZ3MiOiAiO0FBQ0EsWUFBWSxTQUFTOzs7QUNEckIsU0FBa0IsWUFBWTtBQUV2QixTQUFTLFdBQVcsS0FBYztBQUNyQyxRQUFNLEVBQUUsT0FBTyxPQUFPLElBQUk7QUFDMUIsTUFBSSxPQUFPO0FBQ1AsU0FBSyxNQUFNLE1BQU0sU0FBUyxNQUFNLE1BQU0sTUFBTTtBQUFBLEVBQ2hEO0FBQ0o7OztBREZPLFNBQVMsUUFBUSxLQUFxQztBQUN6RCxRQUFNLEVBQUUsTUFBTSxTQUFTLElBQUksVUFBVSxNQUFNLElBQUksT0FBTyxPQUFPLENBQUMsR0FBRyxJQUFJLFdBQVcsSUFBSSxNQUFNO0FBQzFGLFNBQVcsVUFBbUI7QUFBQSxJQUMxQixPQUFPO0FBQUEsTUFDSCxNQUFNLEVBQUUsSUFBSSxLQUFLO0FBQUEsTUFDakIsSUFBSSxFQUFFLFlBQVksb0JBQW9CLGtCQUFrQixXQUFXLE1BQU07QUFBQSxJQUM3RTtBQUFBLElBQ0EsUUFBUSxTQUFTLE1BQU0sU0FBUyxJQUFJLEVBQUUsTUFBTSxFQUFFLElBQUksTUFBTSxFQUFFLElBQUk7QUFBQSxJQUM5RCxrQkFBa0I7QUFBQSxFQUN0QixDQUFDO0FBQ0w7QUFFTyxJQUFNLFdBQVcsQ0FBQyxRQUFpQjtBQUN0QyxhQUFXLEdBQUc7QUFDZCxTQUFPLElBQUksT0FBTztBQUN0QjsiLAogICJuYW1lcyI6IFtdCn0K\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQueryassetDetails.addDependency(graphQlSchema);

    const graphQlResolverQueryassets = new appsync.CfnResolver(this, 'GraphQlResolverQueryassets', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'assets',
      requestMappingTemplate: '{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"Query\",\n    \"query\" : {\n        \"expression\" : \"guid = :guid and begins_with(SK, :sk)\",\n        \"expressionValues\" : {\n            \":guid\": $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n            \":sk\" : $util.dynamodb.toDynamoDBJson(\"REV#\")\n        }\n    }\n}\n',
      responseMappingTemplate: '$utils.toJson($context.result.items)\n',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQueryassets.addDependency(graphQlSchema);

    const graphQlResolverQuerydraftState = new appsync.CfnResolver(this, 'GraphQlResolverQuerydraftState', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'draftState',
      requestMappingTemplate: '#if ($context.arguments.orderBy == \"DESC\")\n    #set($scanIndexForward = false)\n#elseif ($context.arguments.orderBy == \"ASC\")\n    #set($scanIndexForward = true)\n#else\n    #set($scanIndexForward = false)\n#end\n\n{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"Query\",\n    \"query\" : {\n        \"expression\" : \"guid = :guid and begins_with(SK, :sk)\",\n        \"expressionValues\" : {\n            \":guid\": $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n            \":sk\" : $util.dynamodb.toDynamoDBJson(\"DRAFT#PUBLISH_STATE#REV#\")\n        }\n    },\n    \"scanIndexForward\" : $util.toJson($scanIndexForward)\n    #if( ${context.arguments.limit} )\n        ,\"limit\": $util.toJson($context.arguments.limit)\n    #end\n}\n',
      responseMappingTemplate: '#foreach($item in $context.result.items)\n    $util.qr($item.put(\"isDraft\", true))\n#end\n$utils.toJson($context.result.items)',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQuerydraftState.addDependency(graphQlSchema);

    const graphQlResolverQuerylatestAssetDetail = new appsync.CfnResolver(this, 'GraphQlResolverQuerylatestAssetDetail', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'latestAssetDetail',
      code: '// src/resolvers/get-latest-asset-detail.ts\nimport * as ddb from \"@aws-appsync/utils/dynamodb\";\n\n// src/resolvers/util.ts\nimport { util } from \"@aws-appsync/utils\";\nfunction checkError(ctx) {\n  const { error, result } = ctx;\n  if (error) {\n    util.error(error.message, error.type, result);\n  }\n}\n\n// src/resolvers/get-latest-asset-detail.ts\nfunction request(ctx) {\n  const { guid, type } = ctx.arguments;\n  return ddb.query({\n    query: {\n      guid: { eq: guid },\n      SK: { beginsWith: `ASSET_DETAIL#` }\n    },\n    filter: { type: { eq: type } },\n    scanIndexForward: false\n  });\n}\nvar response = (ctx) => {\n  checkError(ctx);\n  return ctx.result.items?.[0];\n};\nexport {\n  request,\n  response\n};\n//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL3Jlc29sdmVycy9nZXQtbGF0ZXN0LWFzc2V0LWRldGFpbC50cyIsICJzcmMvcmVzb2x2ZXJzL3V0aWwudHMiXSwKICAibWFwcGluZ3MiOiAiO0FBQ0EsWUFBWSxTQUFTOzs7QUNEckIsU0FBa0IsWUFBWTtBQUV2QixTQUFTLFdBQVcsS0FBYztBQUNyQyxRQUFNLEVBQUUsT0FBTyxPQUFPLElBQUk7QUFDMUIsTUFBSSxPQUFPO0FBQ1AsU0FBSyxNQUFNLE1BQU0sU0FBUyxNQUFNLE1BQU0sTUFBTTtBQUFBLEVBQ2hEO0FBQ0o7OztBREZPLFNBQVMsUUFBUSxLQUEwQztBQUM5RCxRQUFNLEVBQUUsTUFBTSxLQUFLLElBQUksSUFBSTtBQUMzQixTQUFXLFVBQW1CO0FBQUEsSUFDMUIsT0FBTztBQUFBLE1BQ0gsTUFBTSxFQUFFLElBQUksS0FBSztBQUFBLE1BQ2pCLElBQUksRUFBRSxZQUFZLGdCQUFnQjtBQUFBLElBQ3RDO0FBQUEsSUFDQSxRQUFRLEVBQUUsTUFBTSxFQUFFLElBQUksS0FBSyxFQUFFO0FBQUEsSUFDN0Isa0JBQWtCO0FBQUEsRUFDdEIsQ0FBQztBQUNMO0FBRU8sSUFBTSxXQUFXLENBQUMsUUFBaUI7QUFDdEMsYUFBVyxHQUFHO0FBQ2QsU0FBTyxJQUFJLE9BQU8sUUFBUSxDQUFDO0FBQy9COyIsCiAgIm5hbWVzIjogW10KfQo=\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQuerylatestAssetDetail.addDependency(graphQlSchema);

    const graphQlResolverQueryliveState = new appsync.CfnResolver(this, 'GraphQlResolverQueryliveState', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'liveState',
      requestMappingTemplate: '#if ($context.arguments.orderBy == \"DESC\")\n    #set($scanIndexForward = false)\n#elseif ($context.arguments.orderBy == \"ASC\")\n    #set($scanIndexForward = true)\n#else\n    #set($scanIndexForward = false)\n#end\n\n{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"Query\",\n    \"query\" : {\n        \"expression\" : \"guid = :guid and begins_with(SK, :sk)\",\n        \"expressionValues\" : {\n            \":guid\": $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n            \":sk\" : $util.dynamodb.toDynamoDBJson(\"LIVE#PUBLISH_STATE#REV#\")\n        }\n    },\n    \"scanIndexForward\" : $util.toJson($scanIndexForward)\n    #if( ${context.arguments.limit} )\n        ,\"limit\": $util.toJson($context.arguments.limit)\n    #end\n}\n',
      responseMappingTemplate: '#foreach($item in $context.result.items)\n    $util.qr($item.put(\"isLive\", true))\n#end\n$utils.toJson($context.result.items)',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQueryliveState.addDependency(graphQlSchema);

    const graphQlResolverQuerymostRecent = new appsync.CfnResolver(this, 'GraphQlResolverQuerymostRecent', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'mostRecent',
      requestMappingTemplate: '#if ($context.arguments.orderBy == \"DESC\")\n    #set($scanIndexForward = false)\n#elseif ($context.arguments.orderBy == \"ASC\")\n    #set($scanIndexForward = true)\n#else\n    #set($scanIndexForward = false)\n#end\n\n{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"Query\",\n    \"query\" : {\n        \"expression\" : \"startedDate = :startedDate\",\n        \"expressionValues\" : {\n            \":startedDate\": $util.dynamodb.toDynamoDBJson($context.arguments.date)\n        }\n    },\n    \"index\": \"most-recent-index\",\n    \"scanIndexForward\" : $util.toJson($scanIndexForward)\n    #if( ${context.arguments.nextToken} )\n        ,\"nextToken\": $util.toJson($context.arguments.nextToken)\n    #end\n}\n',
      responseMappingTemplate: '#set($items = $util.defaultIfNull($context.result.items, []))\n#foreach($item in $items)\n    #if($item.SK.startsWith(\"REV#\"))\n        $util.qr($item.put(\"__typename\", \"Asset\"))\n    #else\n        $util.qr($item.put(\"__typename\", \"PublishingState\"))\n        #if($item.SK.startsWith(\"DRAFT#\"))\n            $util.qr($item.put(\"isDraft\", true))\n        #else\n            $util.qr($item.put(\"isDraft\", false))\n        #end\n    #end\n#end\n\n{\n    \"items\": $utils.toJson($items)\n    #if(${context.result.nextToken})\n        ,\"nextToken\": $util.toJson($context.result.nextToken)\n    #end\n}\n',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQuerymostRecent.addDependency(graphQlSchema);

    const graphQlResolverQuerypublishingState = new appsync.CfnResolver(this, 'GraphQlResolverQuerypublishingState', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'publishingState',
      requestMappingTemplate: '#if ($context.arguments.orderBy == \"DESC\")\n    #set($scanIndexForward = false)\n#elseif ($context.arguments.orderBy == \"ASC\")\n    #set($scanIndexForward = true)\n#else\n    #set($scanIndexForward = false)\n#end\n\n{\n    \"version\" : \"2018-05-29\",\n    \"operation\" : \"Query\",\n    \"query\" : {\n        \"expression\" : \"guid = :guid and begins_with(SK, :sk)\",\n        \"expressionValues\" : {\n            \":guid\": $util.dynamodb.toDynamoDBJson($context.arguments.guid),\n            \":sk\" : $util.dynamodb.toDynamoDBJson(\"PUBLISH_STATE#REV#\")\n        }\n    },\n    \"scanIndexForward\" : $util.toJson($scanIndexForward)\n    #if( ${context.arguments.limit} )\n        ,\"limit\": $util.toJson($context.arguments.limit)\n    #end\n}\n',
      responseMappingTemplate: '#foreach($item in $context.result.items)\n    $util.qr($item.put(\"isDraft\", false))\n#end\n$utils.toJson($context.result.items)',
      kind: 'UNIT',
      dataSourceName: graphQlDsVideoEncodeStateTable.attrName,
    });
    graphQlResolverQuerypublishingState.addDependency(graphQlSchema);

    const iamRoleLambdaExecution = new iam.CfnRole(this, 'IamRoleLambdaExecution', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'lambda.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: [
            'video-publisher',
            'nonprod',
            'lambda',
          ].join('-'),
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'logs:CreateLogStream',
                  'logs:CreateLogGroup',
                  'logs:TagResource',
                ],
                Resource: [
                  `arn:${this.partition}:logs:${this.region}:${this.account}:log-group:/aws/lambda/video-publisher-nonprod*:*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'logs:PutLogEvents',
                ],
                Resource: [
                  `arn:${this.partition}:logs:${this.region}:${this.account}:log-group:/aws/lambda/video-publisher-nonprod*:*:*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'cloudwatch:PutMetricData',
                  'ec2:CreateNetworkInterface',
                  'ec2:DescribeNetworkInterfaces',
                  'ec2:DeleteNetworkInterface',
                  'execute-api:Invoke',
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                ],
                Resource: '*',
              },
              {
                Effect: 'Allow',
                Action: [
                  's3:GetObject',
                  's3:DeleteObject',
                  's3:ListBucket',
                  's3:PutObject',
                  's3:PutObjectAcl',
                  's3:GetObjectTagging',
                  's3:PutObjectTagging',
                ],
                Resource: [
                  'arn:aws:s3:::djsp-videostore-nonprod',
                  'arn:aws:s3:::djsp-videostore-nonprod/*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  's3:GetObject',
                  's3:DeleteObject',
                  's3:ListBucket',
                  's3:PutObject',
                  's3:GetObjectTagging',
                ],
                Resource: [
                  'arn:aws:s3:::djsp-video-publisher-drop-nonprod',
                  'arn:aws:s3:::djsp-video-publisher-drop-nonprod/*',
                  'arn:aws:s3:::djsp-video-publisher-capi-output-nonprod',
                  'arn:aws:s3:::djsp-video-publisher-capi-output-nonprod/*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'appsync:GraphQL',
                ],
                Resource: [
                  `${graphQlApi.attrArn}/*/types/*/fields/*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'dynamodb:GetItem',
                  'dynamodb:PutItem',
                  'dynamodb:Query',
                  'dynamodb:Scan',
                  'dynamodb:UpdateItem',
                  'iam:PassRole',
                  'sns:Publish',
                  'secretsmanager:GetSecretValue',
                  'states:StartExecution',
                  'states:ListExecutions',
                  'states:SendTaskFailure',
                  'states:SendTaskSuccess',
                  'states:SendTaskHeartbeat',
                ],
                Resource: [
                  'arn:aws:dynamodb:us-east-1:827737064932:table/video-*',
                  'arn:aws:iam::827737064932:role/video-*',
                  'arn:aws:sns:us-east-1:827737064932:media-*',
                  'arn:aws:sns:us-east-1:827737064932:video-*',
                  'arn:aws:secretsmanager:us-east-1:827737064932:secret:video/*',
                  'arn:aws:states:us-east-1:827737064932:stateMachine:video-*',
                  'arn:aws:states:us-east-1:827737064932:stateMachine:media-*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'mediaconvert:CreateJob',
                  'mediaconvert:DescribeEndpoints',
                  'mediaconvert:GetJob',
                ],
                Resource: [
                  '*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'medialive:DescribeChannel',
                  'medialive:StartChannel',
                  'medialive:StopChannel',
                  'mediapackage:CreateHarvestJob',
                  'mediapackage:ListOriginEndpoints',
                ],
                Resource: [
                  'arn:aws:medialive:*:*:*',
                  'arn:aws:mediapackage:us-east-1:827737064932:origin_endpoints/*',
                  'arn:aws:mediapackage:us-east-1:827737064932:harvest_jobs/*',
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'dynamodb:GetRecords',
                  'dynamodb:GetShardIterator',
                  'dynamodb:DescribeStream',
                  'dynamodb:ListStreams',
                ],
                Resource: [
                  videoEncodeStateV2.attrStreamArn,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'dynamodb:GetRecords',
                  'dynamodb:GetShardIterator',
                  'dynamodb:DescribeStream',
                  'dynamodb:ListStreams',
                ],
                Resource: [
                  videoEncodeStateV2.attrStreamArn,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'sqs:ReceiveMessage',
                  'sqs:DeleteMessage',
                  'sqs:GetQueueAttributes',
                ],
                Resource: [
                  videoPublisherAllessehQueue.attrArn,
                ],
              },
            ],
          },
        },
      ],
      path: '/',
      roleName: [
        'video-publisher',
        'nonprod',
        this.region,
        'lambdaRole',
      ].join('-'),
      managedPolicyArns: [
        videoPublisherAppSyncFullPolicy.ref,
        [
          'arn:',
          this.partition,
          ':iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole',
        ].join(''),
      ],
    });

    const allAssetRevisionsLambdaFunction = new lambda.CfnFunction(this, 'AllAssetRevisionsLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/allAssetRevisions.zip',
      },
      handler: '.middleware/video-publisher-nonprod-allAssetRevisions.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-allAssetRevisions',
      memorySize: 256,
      timeout: 30,
      description: 'Resolver that returns all the revisions for a specific type of asset',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-allAssetRevisions',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    allAssetRevisionsLambdaFunction.addDependency(allAssetRevisionsLogGroup);

    const allessehNotifyLambdaFunction = new lambda.CfnFunction(this, 'AllessehNotifyLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/allessehNotify.zip',
      },
      handler: '.middleware/video-publisher-nonprod-allessehNotify.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-allessehNotify',
      memorySize: 256,
      timeout: 60,
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-allessehNotify',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    allessehNotifyLambdaFunction.addDependency(allessehNotifyLogGroup);

    const apiGatewayResourceApiV1MediaGuidVar = new apigateway.CfnResource(this, 'ApiGatewayResourceApiV1MediaGuidVar', {
      parentId: apiGatewayResourceApiV1Media.ref,
      pathPart: '{guid}',
      restApiId: apiGatewayRestApi.ref,
    });

    const controlMediaLiveChannelLambdaFunction = new lambda.CfnFunction(this, 'ControlMediaLiveChannelLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/controlMediaLiveChannel.zip',
      },
      handler: '.middleware/video-publisher-nonprod-controlMediaLiveChannel.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-controlMediaLiveChannel',
      memorySize: 256,
      timeout: 30,
      description: 'Controls MediaLive channels',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-controlMediaLiveChannel',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    controlMediaLiveChannelLambdaFunction.addDependency(controlMediaLiveChannelLogGroup);

    const copyLambdaFunction = new lambda.CfnFunction(this, 'CopyLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/copy.zip',
      },
      handler: '.middleware/video-publisher-nonprod-copy.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-copy',
      memorySize: 3008,
      timeout: 300,
      description: 'Copy assets from another media item',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-copy',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'VIDEOSTORE_S3_BUCKET': 'djsp-videostore-nonprod',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    copyLambdaFunction.addDependency(copyLogGroup);

    const deleteAssetsApiLambdaFunction = new lambda.CfnFunction(this, 'DeleteAssetsApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/deleteAssetsApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-deleteAssetsApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-deleteAssetsApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for deleting assets',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-deleteAssetsApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    deleteAssetsApiLambdaFunction.addDependency(deleteAssetsApiLogGroup);

    const deleteMediaLambdaFunction = new lambda.CfnFunction(this, 'DeleteMediaLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/deleteMedia.zip',
      },
      handler: '.middleware/video-publisher-nonprod-deleteMedia.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-deleteMedia',
      memorySize: 256,
      timeout: 180,
      description: 'Deletes items in Pubedit or Allesseh',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-deleteMedia',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    deleteMediaLambdaFunction.addDependency(deleteMediaLogGroup);

    const encodeLambdaFunction = new lambda.CfnFunction(this, 'EncodeLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/encode.zip',
      },
      handler: '.middleware/video-publisher-nonprod-encode.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-encode',
      memorySize: 3008,
      timeout: 300,
      description: 'Encoder',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-encode',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'VIDEOSTORE_S3_BUCKET': 'djsp-videostore-nonprod',
          'MEDIA_CONVERT_ROLE_ARN': videoPublisherMediaConvertRole.attrArn,
          'MEDIAPACKAGE_HARVEST_ROLE_ARN': mediaPackageHarvestRole.attrArn,
          'ZENCODER_NOTIFY_URL': 'https://video-publisher.dev.shdsvc.dowjones.io/notify/zencoder',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    encodeLambdaFunction.addDependency(encodeLogGroup);

    const encoderPostProcessLambdaFunction = new lambda.CfnFunction(this, 'EncoderPostProcessLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/encoderPostProcess.zip',
      },
      handler: '.middleware/video-publisher-nonprod-encoderPostProcess.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-encoderPostProcess',
      memorySize: 256,
      timeout: 30,
      description: 'Does any post processing after the encoder finishes',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-encoderPostProcess',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    encoderPostProcessLambdaFunction.addDependency(encoderPostProcessLogGroup);

    const getLatestAssetsLambdaFunction = new lambda.CfnFunction(this, 'GetLatestAssetsLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/getLatestAssets.zip',
      },
      handler: '.middleware/video-publisher-nonprod-getLatestAssets.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-getLatestAssets',
      memorySize: 256,
      timeout: 60,
      description: 'Gets assets from state table and video api',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-getLatestAssets',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'VIDEOSTORE_S3_BUCKET': 'djsp-videostore-nonprod',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    getLatestAssetsLambdaFunction.addDependency(getLatestAssetsLogGroup);

    const getLiveUrlLambdaFunction = new lambda.CfnFunction(this, 'GetLiveUrlLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/getLiveUrl.zip',
      },
      handler: '.middleware/video-publisher-nonprod-getLiveUrl.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-getLiveUrl',
      memorySize: 256,
      timeout: 30,
      description: 'Gets the live URL for a media item',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-getLiveUrl',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    getLiveUrlLambdaFunction.addDependency(getLiveUrlLogGroup);

    const graphQlResolverQueryassetDetailByExternalId = new appsync.CfnResolver(this, 'GraphQlResolverQueryassetDetailByExternalId', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'assetDetailByExternalId',
      code: '\nexport function request() {\n  return {};\n}\n\nexport function response(ctx) {\n  return ctx.prev.result;\n}\n',
      runtime: {
        name: 'APPSYNC_JS',
        runtimeVersion: '1.0.0',
      },
      kind: 'PIPELINE',
      pipelineConfig: {
        functions: [
          graphQlFunctionConfigurationQueryassetDetailByExternalId0.attrFunctionId,
          graphQlFunctionConfigurationQueryassetDetailByExternalId1.attrFunctionId,
        ],
      },
    });
    graphQlResolverQueryassetDetailByExternalId.addDependency(graphQlSchema);

    const jobMonitorLambdaFunction = new lambda.CfnFunction(this, 'JobMonitorLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/jobMonitor.zip',
      },
      handler: '.middleware/video-publisher-nonprod-jobMonitor.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-jobMonitor',
      memorySize: 256,
      timeout: 30,
      description: 'Waits for encoding jobs to finish and resumes the state machine',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-jobMonitor',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    jobMonitorLambdaFunction.addDependency(jobMonitorLogGroup);

    const mediaInfoLambdaFunction = new lambda.CfnFunction(this, 'MediaInfoLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/mediaInfo.zip',
      },
      handler: '.middleware/video-publisher-nonprod-mediaInfo.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-mediaInfo',
      memorySize: 3008,
      timeout: 180,
      architectures: [
        'arm64',
      ],
      description: 'Gathers data about the media file',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-mediaInfo',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      ephemeralStorage: {
        size: 2024,
      },
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
      layers: [
        ffmpegLambdaLayer.ref,
      ],
    });
    mediaInfoLambdaFunction.addDependency(mediaInfoLogGroup);

    const mediaPackageMonitorLambdaFunction = new lambda.CfnFunction(this, 'MediaPackageMonitorLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/mediaPackageMonitor.zip',
      },
      handler: '.middleware/video-publisher-nonprod-mediaPackageMonitor.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-mediaPackageMonitor',
      memorySize: 256,
      timeout: 30,
      description: 'Monitors MediaPackage jobs',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-mediaPackageMonitor',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    mediaPackageMonitorLambdaFunction.addDependency(mediaPackageMonitorLogGroup);

    const pubeditNotifyLambdaFunction = new lambda.CfnFunction(this, 'PubeditNotifyLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/pubeditNotify.zip',
      },
      handler: '.middleware/video-publisher-nonprod-pubeditNotify.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-pubeditNotify',
      memorySize: 256,
      timeout: 30,
      description: 'Called by PubEdit for notifications',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-pubeditNotify',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    pubeditNotifyLambdaFunction.addDependency(pubeditNotifyLogGroup);

    const republishQueryLambdaFunction = new lambda.CfnFunction(this, 'RepublishQueryLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/republishQuery.zip',
      },
      handler: '.middleware/video-publisher-nonprod-republishQuery.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-republishQuery',
      memorySize: 256,
      timeout: 120,
      description: 'Queries Allesseh to get items to republish',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-republishQuery',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'OUTPUT_S3_BUCKET': 'djsp-video-publisher-drop-nonprod',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    republishQueryLambdaFunction.addDependency(republishQueryLogGroup);

    const saveAssetDetailStateLambdaFunction = new lambda.CfnFunction(this, 'SaveAssetDetailStateLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/saveAssetDetailState.zip',
      },
      handler: '.middleware/video-publisher-nonprod-saveAssetDetailState.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-saveAssetDetailState',
      memorySize: 256,
      timeout: 30,
      description: 'Saves the asset detail state',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-saveAssetDetailState',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    saveAssetDetailStateLambdaFunction.addDependency(saveAssetDetailStateLogGroup);

    const saveAssetStateLambdaFunction = new lambda.CfnFunction(this, 'SaveAssetStateLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/saveAssetState.zip',
      },
      handler: '.middleware/video-publisher-nonprod-saveAssetState.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-saveAssetState',
      memorySize: 256,
      timeout: 30,
      description: 'Saves the current asset state',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-saveAssetState',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    saveAssetStateLambdaFunction.addDependency(saveAssetStateLogGroup);

    const saveEncodingStateLambdaFunction = new lambda.CfnFunction(this, 'SaveEncodingStateLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/saveEncodingState.zip',
      },
      handler: '.middleware/video-publisher-nonprod-saveEncodingState.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-saveEncodingState',
      memorySize: 256,
      timeout: 30,
      description: 'Saves the current encoding state',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-saveEncodingState',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    saveEncodingStateLambdaFunction.addDependency(saveEncodingStateLogGroup);

    const saveMetadataLambdaFunction = new lambda.CfnFunction(this, 'SaveMetadataLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/saveMetadata.zip',
      },
      handler: '.middleware/video-publisher-nonprod-saveMetadata.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-saveMetadata',
      memorySize: 1024,
      timeout: 180,
      description: 'Publishes content to Allesseh',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-saveMetadata',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'CAPI_OUTPUT_BUCKET': videoPublisherCapiOutputBucket.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    saveMetadataLambdaFunction.addDependency(saveMetadataLogGroup);

    const savePublishingStateLambdaFunction = new lambda.CfnFunction(this, 'SavePublishingStateLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/savePublishingState.zip',
      },
      handler: '.middleware/video-publisher-nonprod-savePublishingState.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-savePublishingState',
      memorySize: 256,
      timeout: 30,
      description: 'Saves the current publishing state',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-savePublishingState',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    savePublishingStateLambdaFunction.addDependency(savePublishingStateLogGroup);

    const saveTtsLambdaFunction = new lambda.CfnFunction(this, 'SaveTtsLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/saveTts.zip',
      },
      handler: '.middleware/video-publisher-nonprod-saveTts.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-saveTts',
      memorySize: 1024,
      timeout: 180,
      description: 'Publishes TTS content to Allesseh',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-saveTts',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    saveTtsLambdaFunction.addDependency(saveTtsLogGroup);

    const statusNotificationsLambdaFunction = new lambda.CfnFunction(this, 'StatusNotificationsLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/statusNotifications.zip',
      },
      handler: '.middleware/video-publisher-nonprod-statusNotifications.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-statusNotifications',
      memorySize: 256,
      timeout: 30,
      description: 'Listens for status updates from the state table and updates AppSync subscriptions',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-statusNotifications',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    statusNotificationsLambdaFunction.addDependency(statusNotificationsLogGroup);

    const syncAssetsLambdaFunction = new lambda.CfnFunction(this, 'SyncAssetsLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/syncAssets.zip',
      },
      handler: '.middleware/video-publisher-nonprod-syncAssets.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-syncAssets',
      memorySize: 256,
      timeout: 30,
      description: 'Syncs REV#0 asset records with the asset they are pointing to',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-syncAssets',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'false',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    syncAssetsLambdaFunction.addDependency(syncAssetsLogGroup);

    const thumbstripGeneratorLambdaFunction = new lambda.CfnFunction(this, 'ThumbstripGeneratorLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/thumbstripGenerator.zip',
      },
      handler: '.middleware/video-publisher-nonprod-thumbstripGenerator.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-thumbstripGenerator',
      memorySize: 10240,
      timeout: 900,
      architectures: [
        'arm64',
      ],
      description: 'Generates composite thumbnail strips for video trick play',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-thumbstripGenerator',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      layers: [
        ffmpegLambdaLayer.ref,
      ],
    });
    thumbstripGeneratorLambdaFunction.addDependency(thumbstripGeneratorLogGroup);

    const verifyHlsStreamsLambdaFunction = new lambda.CfnFunction(this, 'VerifyHlsStreamsLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/verifyHlsStreams.zip',
      },
      handler: '.middleware/video-publisher-nonprod-verifyHlsStreams.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-verifyHlsStreams',
      memorySize: 256,
      timeout: 30,
      description: 'Checks live HLS streams to make sure they\'re terminated correctly',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-verifyHlsStreams',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    verifyHlsStreamsLambdaFunction.addDependency(verifyHlsStreamsLogGroup);

    const zencoderNotifyLambdaFunction = new lambda.CfnFunction(this, 'ZencoderNotifyLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/zencoderNotify.zip',
      },
      handler: '.middleware/video-publisher-nonprod-zencoderNotify.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-zencoderNotify',
      memorySize: 256,
      timeout: 30,
      description: 'Called by Zencoder via API Gateway when captions are complete',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-zencoderNotify',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    zencoderNotifyLambdaFunction.addDependency(zencoderNotifyLogGroup);

    const allessehNotifyEventSourceMappingSqsVideoPublisherAllessehQueue = new lambda.CfnEventSourceMapping(this, 'AllessehNotifyEventSourceMappingSQSVideoPublisherAllessehQueue', {
      batchSize: 1,
      eventSourceArn: videoPublisherAllessehQueue.attrArn,
      functionName: allessehNotifyLambdaFunction.attrArn,
      enabled: true,
    });
    allessehNotifyEventSourceMappingSqsVideoPublisherAllessehQueue.addDependency(iamRoleLambdaExecution);

    const deleteAssetsApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'DeleteAssetsApiLambdaPermissionApiGateway', {
      functionName: deleteAssetsApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const graphQlDsAllAssetRevisionsLambdaRole = new iam.CfnRole(this, 'GraphQlDsAllAssetRevisionsLambdaRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'AppSync-Datasource-AllAssetRevisionsLambda',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Action: [
                  'lambda:invokeFunction',
                ],
                Effect: 'Allow',
                Resource: [
                  allAssetRevisionsLambdaFunction.attrArn,
                  [
                    allAssetRevisionsLambdaFunction.attrArn,
                    '*',
                  ].join(':'),
                ],
              },
            ],
          },
        },
      ],
    });

    const graphQlDsGetLatestAssetsLambdaRole = new iam.CfnRole(this, 'GraphQlDsGetLatestAssetsLambdaRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'AppSync-Datasource-GetLatestAssetsLambda',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Action: [
                  'lambda:invokeFunction',
                ],
                Effect: 'Allow',
                Resource: [
                  getLatestAssetsLambdaFunction.attrArn,
                  [
                    getLatestAssetsLambdaFunction.attrArn,
                    '*',
                  ].join(':'),
                ],
              },
            ],
          },
        },
      ],
    });

    const graphQlDsSaveAssetDetailStateLambdaRole = new iam.CfnRole(this, 'GraphQlDsSaveAssetDetailStateLambdaRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'AppSync-Datasource-SaveAssetDetailStateLambda',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Action: [
                  'lambda:invokeFunction',
                ],
                Effect: 'Allow',
                Resource: [
                  saveAssetDetailStateLambdaFunction.attrArn,
                  [
                    saveAssetDetailStateLambdaFunction.attrArn,
                    '*',
                  ].join(':'),
                ],
              },
            ],
          },
        },
      ],
    });

    const graphQlDsSaveAssetStateLambdaRole = new iam.CfnRole(this, 'GraphQlDsSaveAssetStateLambdaRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: [
                'appsync.amazonaws.com',
              ],
            },
            Action: [
              'sts:AssumeRole',
            ],
          },
        ],
      },
      policies: [
        {
          policyName: 'AppSync-Datasource-SaveAssetStateLambda',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Action: [
                  'lambda:invokeFunction',
                ],
                Effect: 'Allow',
                Resource: [
                  saveAssetStateLambdaFunction.attrArn,
                  [
                    saveAssetStateLambdaFunction.attrArn,
                    '*',
                  ].join(':'),
                ],
              },
            ],
          },
        },
      ],
    });

    const jobMonitorEventBridgeLambdaPermission1 = new lambda.CfnPermission(this, 'JobMonitorEventBridgeLambdaPermission1', {
      action: 'lambda:InvokeFunction',
      functionName: jobMonitorLambdaFunction.attrArn,
      principal: 'events.amazonaws.com',
      sourceArn: [
        'arn',
        this.partition,
        'events',
        this.region,
        this.account,
        [
          'rule',
          'video-publisher-nonprod-jobMonitor-rule-1',
        ].join('/'),
      ].join(':'),
    });

    const mediaPackageMonitorEventBridgeLambdaPermission1 = new lambda.CfnPermission(this, 'MediaPackageMonitorEventBridgeLambdaPermission1', {
      action: 'lambda:InvokeFunction',
      functionName: mediaPackageMonitorLambdaFunction.attrArn,
      principal: 'events.amazonaws.com',
      sourceArn: [
        'arn',
        this.partition,
        'events',
        this.region,
        this.account,
        [
          'rule',
          'video-publisher-nonprod-mediaPackageMonitor-rule-1',
        ].join('/'),
      ].join(':'),
    });

    const mediaPackageMonitorEventBridgeLambdaPermission2 = new lambda.CfnPermission(this, 'MediaPackageMonitorEventBridgeLambdaPermission2', {
      action: 'lambda:InvokeFunction',
      functionName: mediaPackageMonitorLambdaFunction.attrArn,
      principal: 'events.amazonaws.com',
      sourceArn: [
        'arn',
        this.partition,
        'events',
        this.region,
        this.account,
        [
          'rule',
          'video-publisher-nonprod-mediaPackageMonitor-rule-2',
        ].join('/'),
      ].join(':'),
    });

    const pubeditNotifyLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'PubeditNotifyLambdaPermissionApiGateway', {
      functionName: pubeditNotifyLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const statusNotificationsEventSourceMappingDynamodbVideoEncodeStateV2 = new lambda.CfnEventSourceMapping(this, 'StatusNotificationsEventSourceMappingDynamodbVideoEncodeStateV2', {
      batchSize: 1,
      enabled: true,
      eventSourceArn: videoEncodeStateV2.attrStreamArn,
      functionName: statusNotificationsLambdaFunction.attrArn,
      startingPosition: 'LATEST',
    });
    statusNotificationsEventSourceMappingDynamodbVideoEncodeStateV2.addDependency(iamRoleLambdaExecution);

    const syncAssetsEventSourceMappingDynamodbVideoEncodeStateV2 = new lambda.CfnEventSourceMapping(this, 'SyncAssetsEventSourceMappingDynamodbVideoEncodeStateV2', {
      batchSize: 10,
      enabled: true,
      eventSourceArn: videoEncodeStateV2.attrStreamArn,
      functionName: syncAssetsLambdaFunction.attrArn,
      startingPosition: 'LATEST',
    });
    syncAssetsEventSourceMappingDynamodbVideoEncodeStateV2.addDependency(iamRoleLambdaExecution);

    const videoPublisherCopyStateMachineRole = new iam.CfnRole(this, 'VideoPublisherCopyStateMachineRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: `states.${this.region}.amazonaws.com`,
            },
            Action: 'sts:AssumeRole',
          },
        ],
      },
      policies: [
        {
          policyName: 'nonprod-video-publisher-statemachine',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'lambda:InvokeFunction',
                ],
                Resource: [
                  saveEncodingStateLambdaFunction.attrArn,
                  `${saveEncodingStateLambdaFunction.attrArn}:*`,
                  copyLambdaFunction.attrArn,
                  `${copyLambdaFunction.attrArn}:*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'logs:CreateLogDelivery',
                  'logs:GetLogDelivery',
                  'logs:UpdateLogDelivery',
                  'logs:DeleteLogDelivery',
                  'logs:ListLogDeliveries',
                  'logs:PutResourcePolicy',
                  'logs:DescribeResourcePolicies',
                  'logs:DescribeLogGroups',
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                  'xray:GetSamplingRules',
                  'xray:GetSamplingTargets',
                ],
                Resource: '*',
              },
            ],
          },
        },
      ],
    });

    const videoPublisherDeleteMediaStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherDeleteMediaStateMachine', {
      definitionString: `{
        "Comment": "Deletes media",
        "StartAt": "SaveStartState",
        "States": {
          "SaveStartState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "ResultPath": "$.saveStateOutput",
            "Next": "DeleteMedia",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "draftId.$": "$.draftId",
                "isDeleted": true,
                "isDraft.$": "$.isDraft",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "username.$": "$.username",
                "status": "started",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ]
          },
          "DeleteMedia": {
            "Type": "Task",
            "Comment": "Deletes items in Pubedit or Allesseh",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "SaveFinishedState",
            "Parameters": {
              "FunctionName": "video-publisher-nonprod-deleteMedia",
              "Payload": {
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "isDraft.$": "$.isDraft",
                "username.$": "$.username",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "GuidNotExist"
                ],
                "MaxAttempts": 0
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 10,
                "BackoffRate": 1.5
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ],
            "ResultPath": null
          },
          "SaveFinishedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "End": true,
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "draftId.$": "$.draftId",
                "isDeleted": true,
                "isDraft.$": "$.isDraft",
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "username.$": "$.username",
                "status": "finished",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "SaveFailedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "Fail",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "isDeleted": true,
                "isDraft.$": "$.isDraft",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "error.$": "$.error",
                "username.$": "$.username",
                "status": "failed",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "Fail": {
            "Type": "Fail"
          }
        }
      }`,
      roleArn: videoPublisherStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherDeleteMediaStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-delete-media-nonprod',
    });

    const videoPublisherDraftsStateMachineRole = new iam.CfnRole(this, 'VideoPublisherDraftsStateMachineRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: `states.${this.region}.amazonaws.com`,
            },
            Action: 'sts:AssumeRole',
          },
        ],
      },
      policies: [
        {
          policyName: 'nonprod-video-publisher-statemachine',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'lambda:InvokeFunction',
                ],
                Resource: [
                  savePublishingStateLambdaFunction.attrArn,
                  `${savePublishingStateLambdaFunction.attrArn}:*`,
                  `arn:${this.partition}:lambda:${this.region}:${this.account}:function:video-publisher-nonprod-saveMetadata`,
                  `arn:${this.partition}:lambda:${this.region}:${this.account}:function:video-publisher-nonprod-saveMetadata:*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'logs:CreateLogDelivery',
                  'logs:GetLogDelivery',
                  'logs:UpdateLogDelivery',
                  'logs:DeleteLogDelivery',
                  'logs:ListLogDeliveries',
                  'logs:PutResourcePolicy',
                  'logs:DescribeResourcePolicies',
                  'logs:DescribeLogGroups',
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                  'xray:GetSamplingRules',
                  'xray:GetSamplingTargets',
                ],
                Resource: '*',
              },
            ],
          },
        },
      ],
    });

    const videoPublisherEncoderStateMachineRole = new iam.CfnRole(this, 'VideoPublisherEncoderStateMachineRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: `states.${this.region}.amazonaws.com`,
            },
            Action: 'sts:AssumeRole',
          },
        ],
      },
      policies: [
        {
          policyName: 'nonprod-video-publisher-statemachine',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'lambda:InvokeFunction',
                ],
                Resource: [
                  saveEncodingStateLambdaFunction.attrArn,
                  `${saveEncodingStateLambdaFunction.attrArn}:*`,
                  mediaInfoLambdaFunction.attrArn,
                  `${mediaInfoLambdaFunction.attrArn}:*`,
                  encodeLambdaFunction.attrArn,
                  `${encodeLambdaFunction.attrArn}:*`,
                  `arn:${this.partition}:lambda:${this.region}:${this.account}:function:video-publisher-nonprod-encode`,
                  `arn:${this.partition}:lambda:${this.region}:${this.account}:function:video-publisher-nonprod-encode:*`,
                  thumbstripGeneratorLambdaFunction.attrArn,
                  `${thumbstripGeneratorLambdaFunction.attrArn}:*`,
                  encoderPostProcessLambdaFunction.attrArn,
                  `${encoderPostProcessLambdaFunction.attrArn}:*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'logs:CreateLogDelivery',
                  'logs:GetLogDelivery',
                  'logs:UpdateLogDelivery',
                  'logs:DeleteLogDelivery',
                  'logs:ListLogDeliveries',
                  'logs:PutResourcePolicy',
                  'logs:DescribeResourcePolicies',
                  'logs:DescribeLogGroups',
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                  'xray:GetSamplingRules',
                  'xray:GetSamplingTargets',
                ],
                Resource: '*',
              },
            ],
          },
        },
      ],
    });

    const videopublishernonprodjobMonitorrule1EventBridgeRule = new events.CfnRule(this, 'VideopublishernonprodjobMonitorrule1EventBridgeRule', {
      eventPattern: {
        source: [
          'aws.mediaconvert',
        ],
        'detail-type': [
          'MediaConvert Job State Change',
        ],
        detail: {
          userMetadata: {
            source: [
              'video-publisher-nonprod-encode',
            ],
          },
        },
      },
      name: 'video-publisher-nonprod-jobMonitor-rule-1',
      state: 'ENABLED',
      targets: [
        {
          arn: jobMonitorLambdaFunction.attrArn,
          id: 'video-publisher-nonprod-jobMonitor-rule-1-target',
        },
      ],
    });

    const videopublishernonprodmediaPackageMonitorrule1EventBridgeRule = new events.CfnRule(this, 'VideopublishernonprodmediaPackageMonitorrule1EventBridgeRule', {
      eventPattern: {
        source: [
          'aws.mediapackage',
        ],
        detail: {
          eventName: [
            'CreateHarvestJob',
          ],
          requestParameters: {
            id: [
              {
                prefix: 'pub_',
              },
            ],
          },
        },
      },
      name: 'video-publisher-nonprod-mediaPackageMonitor-rule-1',
      state: 'ENABLED',
      targets: [
        {
          arn: mediaPackageMonitorLambdaFunction.attrArn,
          id: 'video-publisher-nonprod-mediaPackageMonitor-rule-1-target',
        },
      ],
    });

    const videopublishernonprodmediaPackageMonitorrule2EventBridgeRule = new events.CfnRule(this, 'VideopublishernonprodmediaPackageMonitorrule2EventBridgeRule', {
      eventPattern: {
        source: [
          'aws.mediapackage',
        ],
        detail: {
          'harvest_job': {
            id: [
              {
                prefix: 'pub_',
              },
            ],
          },
        },
      },
      name: 'video-publisher-nonprod-mediaPackageMonitor-rule-2',
      state: 'ENABLED',
      targets: [
        {
          arn: mediaPackageMonitorLambdaFunction.attrArn,
          id: 'video-publisher-nonprod-mediaPackageMonitor-rule-2-target',
        },
      ],
    });

    const zencoderNotifyLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'ZencoderNotifyLambdaPermissionApiGateway', {
      functionName: zencoderNotifyLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const apiGatewayMethodApiV1AssetsDelete = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1AssetsDelete', {
      httpMethod: 'DELETE',
      requestParameters: {
        'method.request.querystring.guid': true,
        'method.request.querystring.assetID': true,
        'method.request.querystring.revision': true,
      },
      resourceId: apiGatewayResourceApiV1Assets.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          deleteAssetsApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
      requestValidatorId: apiGatewayVideopublisherRequestValidator.ref,
    });
    apiGatewayMethodApiV1AssetsDelete.addDependency(deleteAssetsApiLambdaPermissionApiGateway);

    const apiGatewayMethodNotifyPubeditPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodNotifyPubeditPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceNotifyPubedit.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: false,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          pubeditNotifyLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
        passthroughBehavior: 'NEVER',
        requestTemplates: {
          'application/json': '\n    #set( $body = $input.json(\"$\") )\n\n    \n  #define( $loop )\n    {\n    #foreach($key in $map.keySet())\n        #set( $k = $util.escapeJavaScript($key) )\n        #set( $v = $util.escapeJavaScript($map.get($key)).replaceAll(\"\\\\\'\", \"\'\") )\n        \"$k\":\n          \"$v\"\n          #if( $foreach.hasNext ) , #end\n    #end\n    }\n  #end\n\n  {\n    \"body\": $body,\n    \"method\": \"$context.httpMethod\",\n    \"principalId\": \"$context.authorizer.principalId\",\n    \"stage\": \"$context.stage\",\n\n    \"cognitoPoolClaims\" : {\n       \n       \"sub\": \"$context.authorizer.claims.sub\"\n    },\n\n    #set( $map = $context.authorizer )\n    \"enhancedAuthContext\": $loop,\n\n    #set( $map = $input.params().header )\n    \"headers\": $loop,\n\n    #set( $map = $input.params().querystring )\n    \"query\": $loop,\n\n    #set( $map = $input.params().path )\n    \"path\": $loop,\n\n    #set( $map = $context.identity )\n    \"identity\": $loop,\n\n    #set( $map = $stageVariables )\n    \"stageVariables\": $loop,\n\n    \"requestPath\": \"$context.resourcePath\"\n  }\n\n  ',
          'application/x-www-form-urlencoded': '\n    #define( $body )\n      {\n      #foreach( $token in $input.path(\'$\').split(\'&\') )\n        #set( $keyVal = $token.split(\'=\') )\n        #set( $keyValSize = $keyVal.size() )\n        #if( $keyValSize >= 1 )\n          #set( $key = $util.escapeJavaScript($util.urlDecode($keyVal[0])) )\n          #if( $keyValSize >= 2 )\n            #set($val = $util.escapeJavaScript($util.urlDecode($keyVal[1])).replaceAll(\"\\\\\'\",\"\'\"))\n          #else\n            #set( $val = \'\' )\n          #end\n          \"$key\": \"$val\"#if($foreach.hasNext),#end\n        #end\n      #end\n      }\n    #end\n\n    \n  #define( $loop )\n    {\n    #foreach($key in $map.keySet())\n        #set( $k = $util.escapeJavaScript($key) )\n        #set( $v = $util.escapeJavaScript($map.get($key)).replaceAll(\"\\\\\'\", \"\'\") )\n        \"$k\":\n          \"$v\"\n          #if( $foreach.hasNext ) , #end\n    #end\n    }\n  #end\n\n  {\n    \"body\": $body,\n    \"method\": \"$context.httpMethod\",\n    \"principalId\": \"$context.authorizer.principalId\",\n    \"stage\": \"$context.stage\",\n\n    \"cognitoPoolClaims\" : {\n       \n       \"sub\": \"$context.authorizer.claims.sub\"\n    },\n\n    #set( $map = $context.authorizer )\n    \"enhancedAuthContext\": $loop,\n\n    #set( $map = $input.params().header )\n    \"headers\": $loop,\n\n    #set( $map = $input.params().querystring )\n    \"query\": $loop,\n\n    #set( $map = $input.params().path )\n    \"path\": $loop,\n\n    #set( $map = $context.identity )\n    \"identity\": $loop,\n\n    #set( $map = $stageVariables )\n    \"stageVariables\": $loop,\n\n    \"requestPath\": \"$context.resourcePath\"\n  }\n\n  ',
        },
        integrationResponses: [
          {
            statusCode: '200',
            selectionPattern: '',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '400',
            selectionPattern: '[\\s\\S]*\\[400\\][\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '401',
            selectionPattern: '[\\s\\S]*\\[401\\][\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '403',
            selectionPattern: '[\\s\\S]*\\[403\\][\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '404',
            selectionPattern: '[\\s\\S]*\\[404\\][\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '422',
            selectionPattern: '[\\s\\S]*\\[422\\][\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '500',
            selectionPattern: '[\\s\\S]*(Process\\s?exited\\s?before\\s?completing\\s?request|\\[500\\])[\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '502',
            selectionPattern: '[\\s\\S]*\\[502\\][\\s\\S]*',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
          {
            statusCode: '504',
            selectionPattern: '([\\s\\S]*\\[504\\][\\s\\S]*)|(.*Task timed out after \\d+\\.\\d+ seconds$)',
            responseParameters: {
            },
            responseTemplates: {
            },
          },
        ],
        requestParameters: {
          'integration.request.header.X-Amz-Invocation-Type': '\'Event\'',
        },
      },
      methodResponses: [
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '200',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '400',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '401',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '403',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '404',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '422',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '500',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '502',
        },
        {
          responseParameters: {
          },
          responseModels: {
          },
          statusCode: '504',
        },
      ],
    });
    apiGatewayMethodNotifyPubeditPost.addDependency(pubeditNotifyLambdaPermissionApiGateway);

    const apiGatewayMethodNotifyZencoderPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodNotifyZencoderPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceNotifyZencoder.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: false,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          zencoderNotifyLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodNotifyZencoderPost.addDependency(zencoderNotifyLambdaPermissionApiGateway);

    const deleteMediaApiLambdaFunction = new lambda.CfnFunction(this, 'DeleteMediaApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/deleteMediaApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-deleteMediaApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-deleteMediaApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for deleting items in Pubedit or Allesseh',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-deleteMediaApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherDeleteMediaStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    deleteMediaApiLambdaFunction.addDependency(deleteMediaApiLogGroup);

    const graphQlDsAllAssetRevisionsLambda = new appsync.CfnDataSource(this, 'GraphQlDsAllAssetRevisionsLambda', {
      apiId: graphQlApi.attrApiId,
      name: 'AllAssetRevisionsLambda',
      description: 'Gets all the revisions for a specific type of asset',
      type: 'AWS_LAMBDA',
      lambdaConfig: {
        lambdaFunctionArn: allAssetRevisionsLambdaFunction.attrArn,
      },
      serviceRoleArn: graphQlDsAllAssetRevisionsLambdaRole.attrArn,
    });

    const graphQlDsGetLatestAssetsLambda = new appsync.CfnDataSource(this, 'GraphQlDsGetLatestAssetsLambda', {
      apiId: graphQlApi.attrApiId,
      name: 'GetLatestAssetsLambda',
      description: 'Gets the latest media assets from state table and video api',
      type: 'AWS_LAMBDA',
      lambdaConfig: {
        lambdaFunctionArn: getLatestAssetsLambdaFunction.attrArn,
      },
      serviceRoleArn: graphQlDsGetLatestAssetsLambdaRole.attrArn,
    });

    const graphQlDsSaveAssetDetailStateLambda = new appsync.CfnDataSource(this, 'GraphQlDsSaveAssetDetailStateLambda', {
      apiId: graphQlApi.attrApiId,
      name: 'SaveAssetDetailStateLambda',
      description: 'Save asset detail state lambda',
      type: 'AWS_LAMBDA',
      lambdaConfig: {
        lambdaFunctionArn: saveAssetDetailStateLambdaFunction.attrArn,
      },
      serviceRoleArn: graphQlDsSaveAssetDetailStateLambdaRole.attrArn,
    });

    const graphQlDsSaveAssetStateLambda = new appsync.CfnDataSource(this, 'GraphQlDsSaveAssetStateLambda', {
      apiId: graphQlApi.attrApiId,
      name: 'SaveAssetStateLambda',
      description: 'Save asset state lambda',
      type: 'AWS_LAMBDA',
      lambdaConfig: {
        lambdaFunctionArn: saveAssetStateLambdaFunction.attrArn,
      },
      serviceRoleArn: graphQlDsSaveAssetStateLambdaRole.attrArn,
    });

    const videoPublisherCopyStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherCopyStateMachine', {
      definitionString: `{
        "Comment": "Copies media assets from one item to another",
        "StartAt": "SaveStartedState",
        "States": {
          "SaveStartedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "CopyAssets",
            "Parameters": {
              "FunctionName": "${saveEncodingStateLambdaFunction.attrArn}",
              "Payload": {
                "assetID.$": "$.assetID",
                "guid.$": "$.destinationGuid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "revision.$": "$.revision",
                "status": "started",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "CopyAssets": {
            "Type": "Task",
            "Resource": "${copyLambdaFunction.attrArn}",
            "Next": "SaveFinishedState",
            "ResultPath": "$.copyResult",
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveFinishedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "End": true,
            "Parameters": {
              "FunctionName": "${saveEncodingStateLambdaFunction.attrArn}",
              "Payload": {
                "assetID.$": "$.assetID",
                "guid.$": "$.destinationGuid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "revision.$": "$.revision",
                "status": "finished",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "SaveFailedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "Fail",
            "Parameters": {
              "FunctionName": "${saveEncodingStateLambdaFunction.attrArn}",
              "Payload": {
                "assetID.$": "$.assetID",
                "error.$": "$.error",
                "guid.$": "$.destinationGuid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "revision.$": "$.revision",
                "status": "failed",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "Fail": {
            "Type": "Fail"
          }
        }
      }`,
      roleArn: videoPublisherCopyStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherCopyStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-copy-nonprod',
    });
    videoPublisherCopyStateMachine.addDependency(videoPublisherCopyStateMachineRole);

    const videoPublisherDeleteMediaStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherDeleteMediaStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-delete-media-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherDeleteMediaStateMachine.ref,
        },
      ],
    });

    const videoPublisherDeleteMediaStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherDeleteMediaStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-delete-media-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherDeleteMediaStateMachine.ref,
        },
      ],
    });

    const videoPublisherDraftsStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherDraftsStateMachine', {
      definitionString: `{
        "Comment": "Publishes drafts",
        "StartAt": "SaveStartState",
        "States": {
          "SaveStartState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "ResultPath": "$.saveStateOutput",
            "Next": "SaveDraft",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "draftId.$": "$.draftId",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "status": "started",
                "isDraft": true,
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ]
          },
          "SaveDraft": {
            "Type": "Task",
            "Comment": "Publishes a draft to Allesseh",
            "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
            "HeartbeatSeconds": 120,
            "Next": "SaveFinishedState",
            "ResultPath": "$.saveResult",
            "Parameters": {
              "FunctionName": "video-publisher-nonprod-saveMetadata",
              "Payload": {
                "assets.$": "$.assets",
                "destination.$": "$.destination",
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "isDraft": true,
                "metadata.$": "$.metadata",
                "product.$": "$.product",
                "SK.$": "$.saveStateOutput.Payload",
                "subType.$": "$.subType",
                "taskToken.$": "$$.Task.Token",
                "traceId.$": "$.traceId",
                "type.$": "$.type"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "AllessehConflictError",
                  "PublishingFatalError"
                ],
                "MaxAttempts": 0
              },
              {
                "ErrorEquals": [
                  "States.Timeout"
                ],
                "IntervalSeconds": 60,
                "MaxAttempts": 2,
                "BackoffRate": 2
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveFinishedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "End": true,
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "draftId.$": "$.draftId",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "saveResult.$": "$.saveResult",
                "status": "finished",
                "isDraft": true,
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "SaveFailedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "Fail",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "draftId.$": "$.draftId",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "error.$": "$.error",
                "status": "failed",
                "isDraft": true,
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "Fail": {
            "Type": "Fail"
          }
        }
      }`,
      roleArn: videoPublisherDraftsStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherDraftsStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-drafts-nonprod',
    });
    videoPublisherDraftsStateMachine.addDependency(videoPublisherDraftsStateMachineRole);

    const videoPublisherEncoderStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherEncoderStateMachine', {
      definitionString: `{
        "Comment": "Encodes media",
        "StartAt": "EncodeFiles",
        "States": {
          "EncodeFiles": {
            "Type": "Map",
            "ItemsPath": "$.sources",
            "Comment": "Encodes media files",
            "Parameters": {
              "executionId.$": "$$.Execution.Id",
              "guid.$": "$.guid",
              "source.$": "$$.Map.Item.Value",
              "subType.$": "$.subType",
              "traceId.$": "$.traceId",
              "type.$": "$.type",
              "username.$": "$.username"
            },
            "End": true,
            "Iterator": {
              "StartAt": "SaveStartState",
              "States": {
                "SaveStartState": {
                  "Type": "Task",
                  "Resource": "arn:aws:states:::lambda:invoke",
                  "ResultSelector": {
                    "Payload.$": "$.Payload"
                  },
                  "ResultPath": "$.saveStateOutput",
                  "Next": "GetMediaInfo",
                  "Parameters": {
                    "FunctionName": "${saveEncodingStateLambdaFunction.attrArn}",
                    "Payload": {
                      "assetID.$": "$.source.assetID",
                      "guid.$": "$.guid",
                      "executionId.$": "$.executionId",
                      "executionInput.$": "$$.Execution.Input",
                      "type.$": "$.source.fileType",
                      "revision.$": "$.source.revision",
                      "source.$": "$.source",
                      "username.$": "$.username",
                      "status": "started",
                      "traceId.$": "$.traceId"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ]
                },
                "GetMediaInfo": {
                  "Type": "Task",
                  "Comment": "Gathers media info from the file",
                  "Next": "ValidateMediaInfo",
                  "ResultPath": "$.mediaInfo",
                  "Resource": "${mediaInfoLambdaFunction.attrArn}",
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "Catch": [
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "ResultPath": "$.error",
                      "Next": "SaveFailedState"
                    }
                  ]
                },
                "ValidateMediaInfo": {
                  "Type": "Choice",
                  "Comment": "Prevents mediaInfo from being null",
                  "Default": "DetermineEncodeType",
                  "Choices": [
                    {
                      "Next": "FormatMediaInfoError",
                      "Variable": "$.mediaInfo",
                      "IsNull": true
                    }
                  ]
                },
                "FormatMediaInfoError": {
                  "Type": "Pass",
                  "Comment": "Creates an error object to be saved in the state table",
                  "Next": "SaveFailedState",
                  "ResultPath": "$.error",
                  "Result": {
                    "Error": "MediaInfo lambda returned null"
                  }
                },
                "DetermineEncodeType": {
                  "Type": "Choice",
                  "Default": "AsyncEncoder",
                  "Choices": [
                    {
                      "Next": "StandardVideoEncoder",
                      "And": [
                        {
                          "Variable": "$.source.fileType",
                          "StringEquals": "video"
                        },
                        {
                          "Not": {
                            "Variable": "$.subType",
                            "StringEquals": "video-atmo"
                          }
                        }
                      ]
                    },
                    {
                      "Next": "SyncEncoder",
                      "Or": [
                        {
                          "Variable": "$.source.fileType",
                          "StringEquals": "image"
                        },
                        {
                          "And": [
                            {
                              "Variable": "$.source.fileType",
                              "StringEquals": "audio"
                            },
                            {
                              "Variable": "$.subType",
                              "StringEquals": "audio-tts"
                            }
                          ]
                        }
                      ]
                    }
                  ]
                },
                "SyncEncoder": {
                  "Type": "Task",
                  "Comment": "Runs a synchronous encoding job",
                  "Next": "PostProcess",
                  "ResultPath": "$.encodingResult",
                  "Resource": "${encodeLambdaFunction.attrArn}",
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "Catch": [
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "ResultPath": "$.error",
                      "Next": "SaveFailedState"
                    }
                  ]
                },
                "AsyncEncoder": {
                  "Type": "Task",
                  "Comment": "Runs a job that needs to pause and wait for a signal from a task token",
                  "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
                  "HeartbeatSeconds": 3600,
                  "Next": "PostProcess",
                  "ResultPath": "$.encodingResult",
                  "Parameters": {
                    "FunctionName": "video-publisher-nonprod-encode",
                    "Payload": {
                      "executionId.$": "$.executionId",
                      "guid.$": "$.guid",
                      "mediaInfo.$": "$.mediaInfo",
                      "saveStateOutput.$": "$.saveStateOutput",
                      "source.$": "$.source",
                      "subType.$": "$.subType",
                      "taskToken.$": "$$.Task.Token",
                      "traceId.$": "$.traceId",
                      "type.$": "$.type"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "ZencoderError"
                      ],
                      "MaxAttempts": 0
                    },
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "PostProcessingFailed",
                        "MediaConvertJobFailed",
                        "MediaConvertJobCanceled"
                      ],
                      "MaxAttempts": 0
                    },
                    {
                      "ErrorEquals": [
                        "States.Timeout"
                      ],
                      "IntervalSeconds": 60,
                      "MaxAttempts": 2,
                      "BackoffRate": 2
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "Catch": [
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "ResultPath": "$.error",
                      "Next": "SaveFailedState"
                    }
                  ]
                },
                "StandardVideoEncoder": {
                  "Type": "Task",
                  "Comment": "Encodes a standard video",
                  "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
                  "HeartbeatSeconds": 3600,
                  "Next": "ThumbstripGenerator",
                  "ResultPath": "$.encodingResult",
                  "Parameters": {
                    "FunctionName": "video-publisher-nonprod-encode",
                    "Payload": {
                      "executionId.$": "$.executionId",
                      "guid.$": "$.guid",
                      "mediaInfo.$": "$.mediaInfo",
                      "saveStateOutput.$": "$.saveStateOutput",
                      "source.$": "$.source",
                      "subType.$": "$.subType",
                      "taskToken.$": "$$.Task.Token",
                      "traceId.$": "$.traceId",
                      "type.$": "$.type"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "ZencoderError"
                      ],
                      "MaxAttempts": 0
                    },
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "PostProcessingFailed",
                        "MediaConvertJobFailed",
                        "MediaConvertJobCanceled"
                      ],
                      "MaxAttempts": 0
                    },
                    {
                      "ErrorEquals": [
                        "States.Timeout"
                      ],
                      "IntervalSeconds": 60,
                      "MaxAttempts": 2,
                      "BackoffRate": 2
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 0
                    }
                  ],
                  "Catch": [
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "ResultPath": "$.error",
                      "Next": "SaveFailedState"
                    }
                  ]
                },
                "ThumbstripGenerator": {
                  "Type": "Task",
                  "Comment": "Creates a thumbstrip from the encoded video",
                  "Next": "PostProcess",
                  "Resource": "arn:aws:states:::lambda:invoke",
                  "Parameters": {
                    "FunctionName": "${thumbstripGeneratorLambdaFunction.attrArn}",
                    "InvocationType": "Event",
                    "Payload": {
                      "guid.$": "$.guid",
                      "mediaInfo.$": "$.mediaInfo",
                      "traceId.$": "$.traceId",
                      "encodingResult.$": "$.encodingResult"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "Catch": [
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "ResultPath": "$.error",
                      "Next": "PostProcess"
                    }
                  ],
                  "ResultPath": null
                },
                "PostProcess": {
                  "Type": "Task",
                  "Resource": "arn:aws:states:::lambda:invoke",
                  "Next": "SaveFinishedState",
                  "Parameters": {
                    "FunctionName": "${encoderPostProcessLambdaFunction.attrArn}",
                    "Payload": {
                      "assetID.$": "$.saveStateOutput.Payload.assetID",
                      "guid.$": "$.guid",
                      "revision.$": "$.saveStateOutput.Payload.revision",
                      "traceId.$": "$.traceId"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "PublishingFatalError"
                      ],
                      "MaxAttempts": 0
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "Catch": [
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "ResultPath": "$.error",
                      "Next": "SaveFailedState"
                    }
                  ],
                  "ResultPath": null
                },
                "SaveFinishedState": {
                  "Type": "Task",
                  "Resource": "arn:aws:states:::lambda:invoke",
                  "OutputPath": "$.encodingResult",
                  "End": true,
                  "Parameters": {
                    "FunctionName": "${saveEncodingStateLambdaFunction.attrArn}",
                    "Payload": {
                      "assetID.$": "$.saveStateOutput.Payload.assetID",
                      "guid.$": "$.guid",
                      "executionId.$": "$.executionId",
                      "executionInput.$": "$$.Execution.Input",
                      "revision.$": "$.saveStateOutput.Payload.revision",
                      "source.$": "$.source",
                      "username.$": "$.username",
                      "status": "finished",
                      "traceId.$": "$.traceId",
                      "type.$": "$.source.fileType"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "ResultPath": null
                },
                "SaveFailedState": {
                  "Type": "Task",
                  "Resource": "arn:aws:states:::lambda:invoke",
                  "Next": "Fail",
                  "Parameters": {
                    "FunctionName": "${saveEncodingStateLambdaFunction.attrArn}",
                    "Payload": {
                      "assetID.$": "$.saveStateOutput.Payload.assetID",
                      "guid.$": "$.guid",
                      "error.$": "$.error",
                      "executionId.$": "$.executionId",
                      "executionInput.$": "$$.Execution.Input",
                      "revision.$": "$.saveStateOutput.Payload.revision",
                      "source.$": "$.source",
                      "username.$": "$.username",
                      "status": "failed",
                      "traceId.$": "$.traceId",
                      "type.$": "$.source.fileType"
                    }
                  },
                  "Retry": [
                    {
                      "ErrorEquals": [
                        "Lambda.ServiceException",
                        "Lambda.AWSLambdaException",
                        "Lambda.SdkClientException"
                      ],
                      "IntervalSeconds": 2,
                      "BackoffRate": 1.3,
                      "MaxAttempts": 25
                    },
                    {
                      "ErrorEquals": [
                        "States.ALL"
                      ],
                      "IntervalSeconds": 2,
                      "MaxAttempts": 5
                    }
                  ],
                  "ResultPath": null
                },
                "Fail": {
                  "Type": "Fail",
                  "ErrorPath": "$.error.Error",
                  "CausePath": "$.error.Cause"
                }
              }
            }
          }
        }
      }`,
      roleArn: videoPublisherEncoderStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherEncoderStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-encoder-nonprod',
    });
    videoPublisherEncoderStateMachine.addDependency(videoPublisherEncoderStateMachineRole);

    const copyApiLambdaFunction = new lambda.CfnFunction(this, 'CopyApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/copyApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-copyApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-copyApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for copying media',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-copyApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherCopyStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    copyApiLambdaFunction.addDependency(copyApiLogGroup);

    const deleteMediaApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'DeleteMediaApiLambdaPermissionApiGateway', {
      functionName: deleteMediaApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const encodeApiLambdaFunction = new lambda.CfnFunction(this, 'EncodeApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/encodeApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-encodeApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-encodeApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for encoding media',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-encodeApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherEncoderStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    encodeApiLambdaFunction.addDependency(encodeApiLogGroup);

    const graphQlResolverMutationsaveAssetDetailState = new appsync.CfnResolver(this, 'GraphQlResolverMutationsaveAssetDetailState', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Mutation',
      fieldName: 'saveAssetDetailState',
      kind: 'UNIT',
      dataSourceName: graphQlDsSaveAssetDetailStateLambda.attrName,
    });
    graphQlResolverMutationsaveAssetDetailState.addDependency(graphQlSchema);

    const graphQlResolverMutationsaveAssetState = new appsync.CfnResolver(this, 'GraphQlResolverMutationsaveAssetState', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Mutation',
      fieldName: 'saveAssetState',
      kind: 'UNIT',
      dataSourceName: graphQlDsSaveAssetStateLambda.attrName,
    });
    graphQlResolverMutationsaveAssetState.addDependency(graphQlSchema);

    const graphQlResolverQueryallAssetRevisions = new appsync.CfnResolver(this, 'GraphQlResolverQueryallAssetRevisions', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'allAssetRevisions',
      kind: 'UNIT',
      dataSourceName: graphQlDsAllAssetRevisionsLambda.attrName,
    });
    graphQlResolverQueryallAssetRevisions.addDependency(graphQlSchema);

    const graphQlResolverQuerylatestAssets = new appsync.CfnResolver(this, 'GraphQlResolverQuerylatestAssets', {
      apiId: graphQlApi.attrApiId,
      typeName: 'Query',
      fieldName: 'latestAssets',
      kind: 'UNIT',
      dataSourceName: graphQlDsGetLatestAssetsLambda.attrName,
    });
    graphQlResolverQuerylatestAssets.addDependency(graphQlSchema);

    const saveDraftApiLambdaFunction = new lambda.CfnFunction(this, 'SaveDraftApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/saveDraftApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-saveDraftApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-saveDraftApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for saving a draft',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-saveDraftApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherDraftsStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    saveDraftApiLambdaFunction.addDependency(saveDraftApiLogGroup);

    const videoPublisherCopyStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherCopyStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-copy-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherCopyStateMachine.ref,
        },
      ],
    });

    const videoPublisherCopyStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherCopyStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-copy-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherCopyStateMachine.ref,
        },
      ],
    });

    const videoPublisherDraftsStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherDraftsStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-drafts-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherDraftsStateMachine.ref,
        },
      ],
    });

    const videoPublisherDraftsStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherDraftsStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-drafts-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherDraftsStateMachine.ref,
        },
      ],
    });

    const videoPublisherEncoderStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherEncoderStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-encoder-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherEncoderStateMachine.ref,
        },
      ],
    });

    const videoPublisherEncoderStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherEncoderStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-encoder-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherEncoderStateMachine.ref,
        },
      ],
    });

    const videoPublisherPublishTtsStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherPublishTtsStateMachine', {
      definitionString: `{
        "Comment": "Publishes a TTS article",
        "StartAt": "SaveStartState",
        "States": {
          "SaveStartState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "ResultPath": "$.saveStateOutput",
            "Next": "DetermineUpdate",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.articleId",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "traceId.$": "$.traceId",
                "status": "started",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ]
          },
          "DetermineUpdate": {
            "Type": "Choice",
            "Comment": "Checks if there are files to encode or not",
            "Choices": [
              {
                "Variable": "$.sources",
                "IsPresent": true,
                "Next": "EncodeFiles"
              },
              {
                "Variable": "$.sources",
                "IsPresent": false,
                "Next": "SaveTts"
              }
            ]
          },
          "EncodeFiles": {
            "Type": "Task",
            "Comment": "Encodes media files",
            "Resource": "arn:aws:states:::states:startExecution.sync:2",
            "TimeoutSeconds": 1200,
            "Parameters": {
              "StateMachineArn": "${videoPublisherEncoderStateMachine.ref}",
              "Input": {
                "guid.$": "$.articleId",
                "sources.$": "$.sources",
                "type.$": "$.type",
                "subType": "audio-tts",
                "traceId.$": "$.traceId",
                "username.$": "$.username",
                "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id"
              }
            },
            "ResultSelector": {
              "encodingTaskResult.$": "$.Output"
            },
            "ResultPath": "$.assets",
            "Next": "SaveTts",
            "Retry": [
              {
                "ErrorEquals": [
                  "States.Timeout"
                ],
                "IntervalSeconds": 60,
                "MaxAttempts": 1
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveTts": {
            "Type": "Task",
            "Comment": "Publishes TTS content to Allesseh",
            "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
            "HeartbeatSeconds": 600,
            "ResultPath": "$.saveResult",
            "Next": "SaveFinishedState",
            "Parameters": {
              "FunctionName": "video-publisher-nonprod-saveTts",
              "Payload": {
                "assets.$": "$.assets",
                "articleId.$": "$.articleId",
                "isDelete.$": "$.isDelete",
                "SK.$": "$.saveStateOutput.Payload",
                "sources.$": "$.sources",
                "type.$": "$.type",
                "taskToken.$": "$$.Task.Token",
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "AllessehConflictError",
                  "PublishingFatalError"
                ],
                "MaxAttempts": 0
              },
              {
                "ErrorEquals": [
                  "States.Timeout"
                ],
                "IntervalSeconds": 60,
                "MaxAttempts": 2,
                "BackoffRate": 2
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 10,
                "BackoffRate": 1.5
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveFinishedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "End": true,
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.articleId",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "saveResult.$": "$.saveResult",
                "status": "finished",
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "SaveFailedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "Fail",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.articleId",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "error.$": "$.error",
                "status": "failed",
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "Fail": {
            "Type": "Fail"
          }
        }
      }`,
      roleArn: videoPublisherStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherPublishTtsStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-publish-tts-nonprod',
    });

    const videoPublisherStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherStateMachine', {
      definitionString: `{
        "Comment": "Publishes media",
        "StartAt": "SaveStartState",
        "States": {
          "SaveStartState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "ResultPath": "$.saveStateOutput",
            "Next": "DetermineUpdate",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "externalLookupId.$": "$.externalLookupId",
                "traceId.$": "$.traceId",
                "username.$": "$.username",
                "status": "started"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ]
          },
          "DetermineUpdate": {
            "Type": "Choice",
            "Comment": "Checks if there are files to encode or not",
            "Choices": [
              {
                "Variable": "$.sources",
                "IsPresent": true,
                "Next": "EncodeFiles"
              },
              {
                "Variable": "$.sources",
                "IsPresent": false,
                "Next": "ShouldUseAsyncSave"
              }
            ]
          },
          "EncodeFiles": {
            "Type": "Task",
            "Comment": "Encodes media files",
            "Resource": "arn:aws:states:::states:startExecution.sync:2",
            "TimeoutSeconds": 1200,
            "Parameters": {
              "StateMachineArn": "${videoPublisherEncoderStateMachine.ref}",
              "Input": {
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "sources.$": "$.sources",
                "subType.$": "$.subType",
                "type.$": "$.type",
                "traceId.$": "$.traceId",
                "username.$": "$.username",
                "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id"
              }
            },
            "ResultSelector": {
              "encodingTaskResult.$": "$.Output"
            },
            "ResultPath": "$.assets",
            "Next": "ShouldUseAsyncSave",
            "Retry": [
              {
                "ErrorEquals": [
                  "States.Timeout"
                ],
                "IntervalSeconds": 60,
                "MaxAttempts": 1
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "ShouldUseAsyncSave": {
            "Type": "Choice",
            "Comment": "Checks if we should publish without waiting for the taskToken",
            "Default": "SaveMetadata",
            "Choices": [
              {
                "Next": "SaveMetadataAsync",
                "And": [
                  {
                    "Variable": "$.saveOptions",
                    "IsPresent": true
                  },
                  {
                    "Variable": "$.saveOptions.async",
                    "IsPresent": true
                  },
                  {
                    "Variable": "$.saveOptions.async",
                    "BooleanEquals": true
                  }
                ]
              }
            ]
          },
          "SaveMetadata": {
            "Type": "Task",
            "Comment": "Publishes content to Allesseh",
            "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
            "HeartbeatSeconds": 600,
            "ResultPath": "$.saveResult",
            "Next": "SaveFinishedState",
            "Parameters": {
              "FunctionName": "video-publisher-nonprod-saveMetadata",
              "Payload": {
                "assets.$": "$.assets",
                "baseId.$": "$.baseId",
                "destination.$": "$.destination",
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "isDraft": false,
                "metadata.$": "$.metadata",
                "minorRevision.$": "$.minorRevision",
                "product.$": "$.product",
                "saveOptions.$": "$.saveOptions",
                "SK.$": "$.saveStateOutput.Payload",
                "subType.$": "$.subType",
                "taskToken.$": "$$.Task.Token",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "AllessehConflictError",
                  "PublishingFatalError"
                ],
                "MaxAttempts": 0
              },
              {
                "ErrorEquals": [
                  "States.Timeout"
                ],
                "IntervalSeconds": 60,
                "MaxAttempts": 2,
                "BackoffRate": 2
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 10,
                "BackoffRate": 1.5
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveMetadataAsync": {
            "Type": "Task",
            "Comment": "Publishes content to Allesseh but doesn't wait on the taskToken",
            "Resource": "arn:aws:states:::lambda:invoke",
            "ResultPath": "$.saveResult",
            "Next": "SaveFinishedState",
            "Parameters": {
              "FunctionName": "video-publisher-nonprod-saveMetadata",
              "Payload": {
                "assets.$": "$.assets",
                "baseId.$": "$.baseId",
                "destination.$": "$.destination",
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "isDraft": false,
                "metadata.$": "$.metadata",
                "minorRevision.$": "$.minorRevision",
                "product.$": "$.product",
                "saveOptions.$": "$.saveOptions",
                "SK.$": "$.saveStateOutput.Payload",
                "subType.$": "$.subType",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "AllessehConflictError",
                  "PublishingFatalError"
                ],
                "MaxAttempts": 0
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 10,
                "BackoffRate": 1.5
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveFinishedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "End": true,
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "externalLookupId.$": "$.externalLookupId",
                "SK.$": "$.saveStateOutput.Payload",
                "saveResult.$": "$.saveResult",
                "username.$": "$.username",
                "status": "finished",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "SaveFailedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "Fail",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "draftId.$": "$.draftId",
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "externalLookupId.$": "$.externalLookupId",
                "SK.$": "$.saveStateOutput.Payload",
                "error.$": "$.error",
                "username.$": "$.username",
                "status": "failed",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "Fail": {
            "Type": "Fail"
          }
        }
      }`,
      roleArn: videoPublisherStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-nonprod',
    });

    const apiGatewayMethodApiV1MediaGuidVarDelete = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1MediaGuidVarDelete', {
      httpMethod: 'DELETE',
      requestParameters: {
        'method.request.querystring.username': false,
        'method.request.path.guid': true,
      },
      resourceId: apiGatewayResourceApiV1MediaGuidVar.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          deleteMediaApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
      requestValidatorId: apiGatewayVideopublisherRequestValidator.ref,
    });
    apiGatewayMethodApiV1MediaGuidVarDelete.addDependency(deleteMediaApiLambdaPermissionApiGateway);

    const apiLambdaFunction = new lambda.CfnFunction(this, 'ApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/api.zip',
      },
      handler: '.middleware/video-publisher-nonprod-api.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-api',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for publishing media',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-api',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    apiLambdaFunction.addDependency(apiLogGroup);

    const copyApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'CopyApiLambdaPermissionApiGateway', {
      functionName: copyApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const encodeApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'EncodeApiLambdaPermissionApiGateway', {
      functionName: encodeApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const publishTtsApiLambdaFunction = new lambda.CfnFunction(this, 'PublishTtsApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/publishTtsApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-publishTtsApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-publishTtsApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for publishing a TTS article',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-publishTtsApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherPublishTtsStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    publishTtsApiLambdaFunction.addDependency(publishTtsApiLogGroup);

    const saveDraftApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'SaveDraftApiLambdaPermissionApiGateway', {
      functionName: saveDraftApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const videoPublisherProcessLiveEventStateMachineRole = new iam.CfnRole(this, 'VideoPublisherProcessLiveEventStateMachineRole', {
      assumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: {
              Service: `states.${this.region}.amazonaws.com`,
            },
            Action: 'sts:AssumeRole',
          },
        ],
      },
      policies: [
        {
          policyName: 'nonprod-video-publisher-statemachine',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Action: [
                  'lambda:InvokeFunction',
                ],
                Resource: [
                  savePublishingStateLambdaFunction.attrArn,
                  `${savePublishingStateLambdaFunction.attrArn}:*`,
                  controlMediaLiveChannelLambdaFunction.attrArn,
                  `${controlMediaLiveChannelLambdaFunction.attrArn}:*`,
                  getLiveUrlLambdaFunction.attrArn,
                  `${getLiveUrlLambdaFunction.attrArn}:*`,
                  verifyHlsStreamsLambdaFunction.attrArn,
                  `${verifyHlsStreamsLambdaFunction.attrArn}:*`,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'states:StartExecution',
                ],
                Resource: [
                  videoPublisherStateMachine.ref,
                  videoPublisherEncoderStateMachine.ref,
                ],
              },
              {
                Effect: 'Allow',
                Action: [
                  'states:DescribeExecution',
                  'states:StopExecution',
                  'logs:CreateLogDelivery',
                  'logs:GetLogDelivery',
                  'logs:UpdateLogDelivery',
                  'logs:DeleteLogDelivery',
                  'logs:ListLogDeliveries',
                  'logs:PutResourcePolicy',
                  'logs:DescribeResourcePolicies',
                  'logs:DescribeLogGroups',
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                  'xray:GetSamplingRules',
                  'xray:GetSamplingTargets',
                ],
                Resource: '*',
              },
              {
                Effect: 'Allow',
                Action: [
                  'events:PutTargets',
                  'events:PutRule',
                  'events:DescribeRule',
                ],
                Resource: [
                  `arn:${this.partition}:events:${this.region}:${this.account}:rule/StepFunctionsGetEventsForStepFunctionsExecutionRule`,
                ],
              },
            ],
          },
        },
      ],
    });

    const videoPublisherPublishDraftsStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherPublishDraftsStateMachine', {
      definitionString: `{
        "Comment": "Publishes a draft and updates the draft item to be published",
        "StartAt": "UpdateDraftStatus",
        "States": {
          "UpdateDraftStatus": {
            "Type": "Task",
            "Comment": "Calls the drafts state machine to update the draft item to be published",
            "Resource": "arn:aws:states:::states:startExecution.sync:2",
            "TimeoutSeconds": 1200,
            "Parameters": {
              "Name.$": "$$.Execution.Name",
              "StateMachineArn": "${videoPublisherDraftsStateMachine.ref}",
              "Input": {
                "assets.$": "$.assets",
                "baseId.$": "$.baseId",
                "destination.$": "$.destination",
                "draftId.$": "$.draftId",
                "externalLookupId.$": "$.externalLookupId",
                "guid.$": "$.guid",
                "metadata.$": "$.metadata",
                "product.$": "$.product",
                "subType.$": "$.subType",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username",
                "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id"
              }
            },
            "Next": "Publish",
            "ResultPath": null
          },
          "Publish": {
            "Type": "Task",
            "Comment": "Calls the publish state machine",
            "Resource": "arn:aws:states:::states:startExecution.sync:2",
            "TimeoutSeconds": 1200,
            "Parameters": {
              "Name.$": "$$.Execution.Name",
              "StateMachineArn": "${videoPublisherStateMachine.ref}",
              "Input": {
                "assets.$": "$.assets",
                "baseId.$": "$.baseId",
                "destination.$": "$.destination",
                "draftId.$": "$.draftId",
                "externalLookupId.$": "$.externalLookupId",
                "guid.$": "$.guid",
                "metadata.$": "$.metadata",
                "minorRevision.$": "$.minorRevision",
                "product.$": "$.product",
                "saveOptions.$": "$.saveOptions",
                "subType.$": "$.subType",
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username.$": "$.username",
                "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id"
              }
            },
            "End": true,
            "ResultPath": null
          }
        }
      }`,
      roleArn: videoPublisherStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherPublishDraftsStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-publish-draft-nonprod',
    });

    const videoPublisherPublishTtsStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherPublishTtsStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-publish-tts-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherPublishTtsStateMachine.ref,
        },
      ],
    });

    const videoPublisherPublishTtsStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherPublishTtsStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-publish-tts-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherPublishTtsStateMachine.ref,
        },
      ],
    });

    const videoPublisherRepublishStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherRepublishStateMachine', {
      definitionString: `{
        "Comment": "Republishes items based on the results of an Allesseh query",
        "StartAt": "Query",
        "States": {
          "Query": {
            "Type": "Task",
            "Resource": "${republishQueryLambdaFunction.attrArn}",
            "Next": "Republish",
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ]
          },
          "Republish": {
            "Type": "Map",
            "ItemReader": {
              "Resource": "arn:aws:states:::s3:getObject",
              "ReaderConfig": {
                "InputType": "JSON"
              },
              "Parameters": {
                "Bucket.$": "$.itemsBucket",
                "Key.$": "$.itemsKey"
              }
            },
            "ItemSelector": {
              "input.$": "$$.Map.Item.Value"
            },
            "Next": "Cleanup",
            "MaxConcurrency": 5,
            "ItemProcessor": {
              "ProcessorConfig": {
                "Mode": "DISTRIBUTED",
                "ExecutionType": "STANDARD"
              },
              "StartAt": "Publish",
              "States": {
                "Publish": {
                  "Type": "Task",
                  "Comment": "Calls the publish state machine",
                  "Resource": "arn:aws:states:::states:startExecution.sync:2",
                  "TimeoutSeconds": 1200,
                  "Parameters": {
                    "Name.$": "States.Format('{}_repub{}', $.input.guid, States.UUID())",
                    "StateMachineArn": "${videoPublisherStateMachine.ref}",
                    "Input.$": "$.input"
                  },
                  "End": true,
                  "ResultPath": null
                }
              }
            },
            "ResultPath": null
          },
          "Cleanup": {
            "Type": "Task",
            "Resource": "arn:aws:states:::aws-sdk:s3:deleteObject",
            "End": true,
            "Parameters": {
              "Bucket.$": "$.itemsBucket",
              "Key.$": "$.itemsKey"
            }
          }
        }
      }`,
      roleArn: videoPublisherStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherRepublishStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-republish-nonprod',
    });

    const videoPublisherStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherStateMachine.ref,
        },
      ],
    });

    const videoPublisherStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherStateMachine.ref,
        },
      ],
    });

    const apiGatewayMethodApiV1CopyPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1CopyPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1Copy.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          copyApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1CopyPost.addDependency(copyApiLambdaPermissionApiGateway);

    const apiGatewayMethodApiV1EncodePost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1EncodePost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1Encode.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          encodeApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1EncodePost.addDependency(encodeApiLambdaPermissionApiGateway);

    const apiGatewayMethodApiV1SaveDashdraftPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1SaveDashdraftPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1SaveDashdraft.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          saveDraftApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1SaveDashdraftPost.addDependency(saveDraftApiLambdaPermissionApiGateway);

    const apiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'ApiLambdaPermissionApiGateway', {
      functionName: apiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const publishDraftApiLambdaFunction = new lambda.CfnFunction(this, 'PublishDraftApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/publishDraftApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-publishDraftApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-publishDraftApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint for publishing a draft',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-publishDraftApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherPublishDraftsStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
    });
    publishDraftApiLambdaFunction.addDependency(publishDraftApiLogGroup);

    const publishTtsApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'PublishTtsApiLambdaPermissionApiGateway', {
      functionName: publishTtsApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const videoPublisherProcessLiveEventStateMachine = new stepfunctions.CfnStateMachine(this, 'VideoPublisherProcessLiveEventStateMachine', {
      definitionString: `{
        "Comment": "Harvests and publishes live event streams after they're complete",
        "StartAt": "SaveStartState",
        "States": {
          "SaveStartState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "ResultSelector": {
              "Payload.$": "$.Payload"
            },
            "ResultPath": "$.saveStateOutput",
            "Next": "StopMediaLiveChannel",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "status": "started",
                "isLive": true,
                "traceId.$": "$.traceId",
                "username.$": "$.username"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ]
          },
          "StopMediaLiveChannel": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "GetLiveUrl",
            "Parameters": {
              "FunctionName": "${controlMediaLiveChannelLambdaFunction.attrArn}",
              "Payload": {
                "channelId.$": "$.mediaLiveChannelId",
                "action": "stop",
                "traceId.$": "$.traceId"
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "Next": "GetLiveUrl",
                "ResultPath": null
              }
            ],
            "ResultPath": null
          },
          "GetLiveUrl": {
            "Type": "Task",
            "Resource": "${getLiveUrlLambdaFunction.attrArn}",
            "ResultPath": "$.liveUrl",
            "Next": "PublishDuration",
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              }
            ],
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "Next": "SaveFailedState",
                "ResultPath": null
              }
            ]
          },
          "PublishDuration": {
            "Type": "Task",
            "Comment": "Republishes the item with the media duration",
            "Resource": "arn:aws:states:::states:startExecution.sync:2",
            "TimeoutSeconds": 1200,
            "ResultSelector": {
              "Output.$": "$.Output"
            },
            "ResultPath": "$.publishDurationOutput",
            "Next": "ProcessAssets",
            "Parameters": {
              "Name.$": "States.Format('{}-duration', $$.Execution.Name)",
              "StateMachineArn": "${videoPublisherStateMachine.ref}",
              "Input": {
                "guid.$": "$.guid",
                "metadata": {
                  "duration.$": "$.duration"
                },
                "minorRevision": true,
                "product.$": "$.product",
                "saveOptions": {
                  "async": false
                },
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username": "video-publisher-live-events-nonprod",
                "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id",
                "assets": null,
                "baseId": null,
                "destination": null,
                "draftId": null,
                "externalLookupId": null,
                "subType": null
              }
            },
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "ProcessAssets": {
            "Type": "Parallel",
            "Next": "PublishFinishedAsset",
            "ResultPath": "$.processResults",
            "ResultSelector": {
              "harvest.$": "$[0]",
              "mezzanine.$": "$[1]"
            },
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ],
            "Branches": [
              {
                "StartAt": "HarvestLiveVideo",
                "States": {
                  "HarvestLiveVideo": {
                    "Type": "Task",
                    "Comment": "Harvest the live video from MediaPackage",
                    "Resource": "arn:aws:states:::states:startExecution.sync:2",
                    "TimeoutSeconds": 14400,
                    "ResultSelector": {
                      "Output.$": "$.Output"
                    },
                    "ResultPath": "$.harvestLiveVideoOutput",
                    "Next": "VerifyHlsStreams",
                    "Parameters": {
                      "Name.$": "States.Format('{}-harvest', $$.Execution.Name)",
                      "StateMachineArn": "${videoPublisherEncoderStateMachine.ref}",
                      "Input": {
                        "guid.$": "$.guid",
                        "saveOptions": {
                          "async": false
                        },
                        "sources": [
                          {
                            "assetID.$": "$.assetID",
                            "revision.$": "$.revision",
                            "fileType.$": "$.type",
                            "harvestStartTime.$": "$.harvestStartTime",
                            "harvestEndTime.$": "$.harvestEndTime",
                            "mediaLiveChannelId.$": "$.mediaLiveChannelId",
                            "url.$": "$.liveUrl",
                            "type": "live"
                          }
                        ],
                        "traceId.$": "$.traceId",
                        "type": "video",
                        "username.$": "$.username",
                        "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id",
                        "destination": null,
                        "subType": null
                      }
                    }
                  },
                  "VerifyHlsStreams": {
                    "Type": "Task",
                    "Resource": "arn:aws:states:::lambda:invoke",
                    "ResultPath": "$.verifyHlsStreamsOutput",
                    "Next": "End",
                    "Parameters": {
                      "FunctionName": "${verifyHlsStreamsLambdaFunction.attrArn}",
                      "Payload": {
                        "guid.$": "$.guid",
                        "traceId.$": "$.traceId"
                      }
                    },
                    "Retry": [
                      {
                        "ErrorEquals": [
                          "Lambda.ServiceException",
                          "Lambda.AWSLambdaException",
                          "Lambda.SdkClientException"
                        ],
                        "IntervalSeconds": 2,
                        "BackoffRate": 1.3,
                        "MaxAttempts": 25
                      },
                      {
                        "ErrorEquals": [
                          "States.ALL"
                        ],
                        "IntervalSeconds": 2,
                        "MaxAttempts": 5
                      }
                    ],
                    "Catch": [
                      {
                        "ErrorEquals": [
                          "States.ALL"
                        ],
                        "Next": "End",
                        "ResultPath": null
                      }
                    ]
                  },
                  "End": {
                    "Type": "Pass",
                    "End": true
                  }
                }
              },
              {
                "StartAt": "CreateMezzanineFiles",
                "States": {
                  "CreateMezzanineFiles": {
                    "Type": "Task",
                    "Comment": "Create live video mezzanine files",
                    "Resource": "arn:aws:states:::states:startExecution.sync:2",
                    "TimeoutSeconds": 14400,
                    "ResultSelector": {
                      "Output.$": "$.Output"
                    },
                    "End": true,
                    "Parameters": {
                      "Name.$": "States.Format('{}-mezzanine', $$.Execution.Name)",
                      "StateMachineArn": "${videoPublisherEncoderStateMachine.ref}",
                      "Input": {
                        "guid.$": "$.guid",
                        "saveOptions": {
                          "async": false
                        },
                        "subType": "video-live-hls",
                        "sources": [
                          {
                            "assetID": "live-mezzanine",
                            "revision.$": "$.revision",
                            "fileType.$": "$.type",
                            "harvestStartTime.$": "$.harvestStartTime",
                            "harvestEndTime.$": "$.harvestEndTime",
                            "mediaLiveChannelId.$": "$.mediaLiveChannelId",
                            "url.$": "$.liveUrl",
                            "type": "live"
                          }
                        ],
                        "traceId.$": "$.traceId",
                        "type": "video",
                        "username.$": "$.username",
                        "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id",
                        "destination": null
                      }
                    }
                  }
                }
              }
            ]
          },
          "PublishFinishedAsset": {
            "Type": "Task",
            "Comment": "Republishes the item with the processed HLS streams",
            "Resource": "arn:aws:states:::states:startExecution.sync:2",
            "TimeoutSeconds": 1200,
            "Next": "SaveFinishedState",
            "ResultPath": "$.saveResult",
            "Parameters": {
              "Name.$": "States.Format('{}-final', $$.Execution.Name)",
              "StateMachineArn": "${videoPublisherStateMachine.ref}",
              "Input": {
                "assets": [
                  {
                    "assetID.$": "$.assetID",
                    "revision.$": "$.revision"
                  }
                ],
                "guid.$": "$.guid",
                "metadata": {
                  "duration.$": "$.duration"
                },
                "minorRevision": false,
                "product.$": "$.product",
                "saveOptions": {
                  "async": false
                },
                "traceId.$": "$.traceId",
                "type.$": "$.type",
                "username": "video-publisher-live-events-nonprod",
                "AWS_STEP_FUNCTIONS_STARTED_BY_EXECUTION_ID.$": "$$.Execution.Id",
                "baseId": null,
                "destination": null,
                "draftId": null,
                "externalLookupId": null,
                "subType": null
              }
            },
            "Catch": [
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "ResultPath": "$.error",
                "Next": "SaveFailedState"
              }
            ]
          },
          "SaveFinishedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "End": true,
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "saveResult.$": "$.saveResult",
                "status": "finished",
                "isLive": true,
                "traceId.$": "$.traceId",
                "username.$": "$.username",
                "draftId": null,
                "externalLookupId": null
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "SaveFailedState": {
            "Type": "Task",
            "Resource": "arn:aws:states:::lambda:invoke",
            "Next": "Fail",
            "Parameters": {
              "FunctionName": "${savePublishingStateLambdaFunction.attrArn}",
              "Payload": {
                "guid.$": "$.guid",
                "executionId.$": "$$.Execution.Id",
                "executionInput.$": "$$.Execution.Input",
                "SK.$": "$.saveStateOutput.Payload",
                "error.$": "$.error",
                "status": "failed",
                "isLive": true,
                "traceId.$": "$.traceId",
                "username.$": "$.username",
                "draftId": null,
                "externalLookupId": null
              }
            },
            "Retry": [
              {
                "ErrorEquals": [
                  "Lambda.ServiceException",
                  "Lambda.AWSLambdaException",
                  "Lambda.SdkClientException"
                ],
                "IntervalSeconds": 2,
                "BackoffRate": 1.3,
                "MaxAttempts": 25
              },
              {
                "ErrorEquals": [
                  "States.ALL"
                ],
                "IntervalSeconds": 2,
                "MaxAttempts": 5
              }
            ],
            "ResultPath": null
          },
          "Fail": {
            "Type": "Fail",
            "ErrorPath": "$.error.Error",
            "CausePath": "$.error.Cause"
          }
        }
      }`,
      roleArn: videoPublisherProcessLiveEventStateMachineRole.attrArn,
      loggingConfiguration: {
        level: 'ALL',
        includeExecutionData: true,
        destinations: [
          {
            cloudWatchLogsLogGroup: {
              logGroupArn: videoPublisherProcessLiveEventStateMachineLogGroup.attrArn,
            },
          },
        ],
      },
      tracingConfiguration: {
        enabled: true,
      },
      stateMachineName: 'video-publisher-process-live-event-nonprod',
    });
    videoPublisherProcessLiveEventStateMachine.addDependency(videoPublisherProcessLiveEventStateMachineRole);

    const videoPublisherPublishDraftsStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherPublishDraftsStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-publish-draft-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherPublishDraftsStateMachine.ref,
        },
      ],
    });

    const videoPublisherPublishDraftsStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherPublishDraftsStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-publish-draft-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherPublishDraftsStateMachine.ref,
        },
      ],
    });

    const videoPublisherRepublishStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherRepublishStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-republish-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherRepublishStateMachine.ref,
        },
      ],
    });

    const videoPublisherRepublishStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherRepublishStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-republish-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherRepublishStateMachine.ref,
        },
      ],
    });

    const apiGatewayMethodApiV1PublishDashttsDelete = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1PublishDashttsDelete', {
      httpMethod: 'DELETE',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1PublishDashtts.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          publishTtsApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1PublishDashttsDelete.addDependency(publishTtsApiLambdaPermissionApiGateway);

    const apiGatewayMethodApiV1PublishDashttsPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1PublishDashttsPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1PublishDashtts.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          publishTtsApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1PublishDashttsPost.addDependency(publishTtsApiLambdaPermissionApiGateway);

    const apiGatewayMethodApiV1PublishPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1PublishPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1Publish.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          apiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1PublishPost.addDependency(apiLambdaPermissionApiGateway);

    const processLiveEventApiLambdaFunction = new lambda.CfnFunction(this, 'ProcessLiveEventApiLambdaFunction', {
      code: {
        s3Bucket: serverlessDeploymentBucket.ref,
        s3Key: 'serverless/video-publisher/nonprod/1757710494247-2025-09-12T20:54:54.247Z/processLiveEventApi.zip',
      },
      handler: '.middleware/video-publisher-nonprod-processLiveEventApi.handler',
      runtime: 'nodejs20.x',
      functionName: 'video-publisher-nonprod-processLiveEventApi',
      memorySize: 256,
      timeout: 30,
      description: 'Endpoint to process live events',
      tags: [
        {
          key: 'Name',
          value: 'video-publisher-nonprod-processLiveEventApi',
        },
        {
          key: 'appid',
          value: 'video_vod_encoders',
        },
        {
          key: 'app_name',
          value: 'video-publisher',
        },
      ],
      environment: {
        variables: {
          'AWS_NODEJS_CONNECTION_REUSE_ENABLED': '1',
          DEBUG: 'video:*',
          'DEBUG_DEPTH': '10',
          'NODE_ENV': 'production',
          'NODE_OPTIONS': '--enable-source-maps',
          STAGE: 'nonprod',
          'ALLESSEH_TIMEOUT': '10000',
          'ALLESSEH_PUBLISHER_API_KEY': 'pub-videoapi-nonprod-UzuaqwB0kC7b3vjLEFdpn3JAylFkj4G9aSNS4pom',
          'INJECTOR_TIMEOUT': '120000',
          'API_GW_DOMAIN': 'video-publisher.dev.shdsvc.dowjones.io',
          'TRACING_ENABLED': 'true',
          'SLACK_CHANNEL': 'video-errors',
          'SLACK_LOGGING_ENABLED': 'false',
          'STATE_MACHINE_ARN': videoPublisherProcessLiveEventStateMachine.ref,
        },
      },
      role: iamRoleLambdaExecution.attrArn,
      vpcConfig: {
        securityGroupIds: [
          'sg-0be18c74',
        ],
        subnetIds: [
          'subnet-d3565988',
          'subnet-1633f35e',
        ],
      },
    });
    processLiveEventApiLambdaFunction.addDependency(processLiveEventApiLogGroup);

    const publishDraftApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'PublishDraftApiLambdaPermissionApiGateway', {
      functionName: publishDraftApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const videoPublisherProcessLiveEventStateMachineExecutionsAbortedAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherProcessLiveEventStateMachineExecutionsAbortedAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsAborted',
      alarmDescription: 'video-publisher-process-live-event-nonprod[nonprod][us-east-1]: executions were aborted',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherProcessLiveEventStateMachine.ref,
        },
      ],
    });

    const videoPublisherProcessLiveEventStateMachineExecutionsTimedOutAlarm = new cloudwatch.CfnAlarm(this, 'VideoPublisherProcessLiveEventStateMachineExecutionsTimedOutAlarm', {
      namespace: 'AWS/States',
      metricName: 'ExecutionsTimedOut',
      alarmDescription: 'video-publisher-process-live-event-nonprod[nonprod][us-east-1]: executions timed out',
      threshold: 1,
      period: 60,
      evaluationPeriods: 1,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      statistic: 'Sum',
      okActions: [
      ],
      alarmActions: [
        'arn:aws:sns:us-east-1:827737064932:video-errors-nonprod',
      ],
      insufficientDataActions: [
      ],
      treatMissingData: 'missing',
      dimensions: [
        {
          name: 'StateMachineArn',
          value: videoPublisherProcessLiveEventStateMachine.ref,
        },
      ],
    });

    const apiGatewayMethodApiV1PublishDashdraftPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1PublishDashdraftPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1PublishDashdraft.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          publishDraftApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1PublishDashdraftPost.addDependency(publishDraftApiLambdaPermissionApiGateway);

    const processLiveEventApiLambdaPermissionApiGateway = new lambda.CfnPermission(this, 'ProcessLiveEventApiLambdaPermissionApiGateway', {
      functionName: processLiveEventApiLambdaFunction.attrArn,
      action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com',
      sourceArn: [
        'arn:',
        this.partition,
        ':execute-api:',
        this.region,
        ':',
        this.account,
        ':',
        apiGatewayRestApi.ref,
        '/*/*',
      ].join(''),
    });

    const apiGatewayMethodApiV1ProcessDashliveDasheventPost = new apigateway.CfnMethod(this, 'ApiGatewayMethodApiV1ProcessDashliveDasheventPost', {
      httpMethod: 'POST',
      requestParameters: {
      },
      resourceId: apiGatewayResourceApiV1ProcessDashliveDashevent.ref,
      restApiId: apiGatewayRestApi.ref,
      apiKeyRequired: true,
      authorizationType: 'NONE',
      integration: {
        integrationHttpMethod: 'POST',
        type: 'AWS_PROXY',
        uri: [
          'arn:',
          this.partition,
          ':apigateway:',
          this.region,
          ':lambda:path/2015-03-31/functions/',
          processLiveEventApiLambdaFunction.attrArn,
          '/invocations',
        ].join(''),
      },
      methodResponses: [
      ],
    });
    apiGatewayMethodApiV1ProcessDashliveDasheventPost.addDependency(processLiveEventApiLambdaPermissionApiGateway);

    const apiGatewayDeployment1757710458985 = new apigateway.CfnDeployment(this, 'ApiGatewayDeployment1757710458985', {
      restApiId: apiGatewayRestApi.ref,
      stageName: 'nonprod',
    });
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1PublishPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1CopyPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1AssetsDelete);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1MediaGuidVarDelete);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1EncodePost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1ProcessDashliveDasheventPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodNotifyPubeditPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1PublishDashdraftPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1PublishDashttsPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1PublishDashttsDelete);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodApiV1SaveDashdraftPost);
    apiGatewayDeployment1757710458985.addDependency(apiGatewayMethodNotifyZencoderPost);

    const apiGatewayApiKey1 = new apigateway.CfnApiKey(this, 'ApiGatewayApiKey1', {
      enabled: true,
      name: 'video-publisher-drop-barrons-afp-nonprod',
      stageKeys: [
        {
          restApiId: apiGatewayRestApi.ref,
          stageName: 'nonprod',
        },
      ],
    });
    apiGatewayApiKey1.addDependency(apiGatewayDeployment1757710458985);

    const apiGatewayApiKey2 = new apigateway.CfnApiKey(this, 'ApiGatewayApiKey2', {
      enabled: true,
      name: 'video-publisher-drop-article-text-to-speech-nonprod',
      stageKeys: [
        {
          restApiId: apiGatewayRestApi.ref,
          stageName: 'nonprod',
        },
      ],
    });
    apiGatewayApiKey2.addDependency(apiGatewayDeployment1757710458985);

    const apiGatewayUsagePlan = new apigateway.CfnUsagePlan(this, 'ApiGatewayUsagePlan', {
      apiStages: [
        {
          apiId: apiGatewayRestApi.ref,
          stage: 'nonprod',
        },
      ],
      description: 'Usage plan for video-publisher nonprod stage',
      usagePlanName: 'video-publisher-nonprod',
    });
    apiGatewayUsagePlan.addDependency(apiGatewayDeployment1757710458985);

    const apiGatewayUsagePlanKey1 = new apigateway.CfnUsagePlanKey(this, 'ApiGatewayUsagePlanKey1', {
      keyId: apiGatewayApiKey1.ref,
      keyType: 'API_KEY',
      usagePlanId: apiGatewayUsagePlan.ref,
    });

    const apiGatewayUsagePlanKey2 = new apigateway.CfnUsagePlanKey(this, 'ApiGatewayUsagePlanKey2', {
      keyId: apiGatewayApiKey2.ref,
      keyType: 'API_KEY',
      usagePlanId: apiGatewayUsagePlan.ref,
    });

    // Outputs
    this.serverlessDeploymentBucketName = serverlessDeploymentBucket.ref;
    new cdk.CfnOutput(this, 'CfnOutputServerlessDeploymentBucketName', {
      key: 'ServerlessDeploymentBucketName',
      exportName: 'sls-video-publisher-nonprod-ServerlessDeploymentBucketName',
      value: this.serverlessDeploymentBucketName!.toString(),
    });
    this.serverlessDeploymentBucketAccelerated = true;
    new cdk.CfnOutput(this, 'CfnOutputServerlessDeploymentBucketAccelerated', {
      key: 'ServerlessDeploymentBucketAccelerated',
      exportName: 'sls-video-publisher-nonprod-ServerlessDeploymentBucketAccelerated',
      value: this.serverlessDeploymentBucketAccelerated!.toString(),
    });
    this.ffmpegLambdaLayerQualifiedArn = ffmpegLambdaLayer.ref;
    new cdk.CfnOutput(this, 'CfnOutputFfmpegLambdaLayerQualifiedArn', {
      key: 'FfmpegLambdaLayerQualifiedArn',
      description: 'Current Lambda layer version',
      exportName: 'sls-video-publisher-nonprod-FfmpegLambdaLayerQualifiedArn',
      value: this.ffmpegLambdaLayerQualifiedArn!.toString(),
    });
    this.ffmpegLambdaLayerHash = '6ca14e31181d91e94d0ffbfbd490d6bd9b453435';
    new cdk.CfnOutput(this, 'CfnOutputFfmpegLambdaLayerHash', {
      key: 'FfmpegLambdaLayerHash',
      description: 'Current Lambda layer hash',
      exportName: 'sls-video-publisher-nonprod-FfmpegLambdaLayerHash',
      value: this.ffmpegLambdaLayerHash!.toString(),
    });
    this.ffmpegLambdaLayerS3Key = 'serverless/video-publisher/nonprod/1750211683803-2025-06-18T01:54:43.803Z/ffmpeg.zip';
    new cdk.CfnOutput(this, 'CfnOutputFfmpegLambdaLayerS3Key', {
      key: 'FfmpegLambdaLayerS3Key',
      description: 'Current Lambda layer S3Key',
      exportName: 'sls-video-publisher-nonprod-FfmpegLambdaLayerS3Key',
      value: this.ffmpegLambdaLayerS3Key!.toString(),
    });
    this.videoPublisherCopyStateMachineArn = videoPublisherCopyStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherCopyStateMachineArn', {
      key: 'VideoPublisherCopyStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherCopyStateMachineArn',
      value: this.videoPublisherCopyStateMachineArn!.toString(),
    });
    this.videoPublisherDeleteMediaStateMachineArn = videoPublisherDeleteMediaStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherDeleteMediaStateMachineArn', {
      key: 'VideoPublisherDeleteMediaStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherDeleteMediaStateMachineArn',
      value: this.videoPublisherDeleteMediaStateMachineArn!.toString(),
    });
    this.videoPublisherDraftsStateMachineArn = videoPublisherDraftsStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherDraftsStateMachineArn', {
      key: 'VideoPublisherDraftsStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherDraftsStateMachineArn',
      value: this.videoPublisherDraftsStateMachineArn!.toString(),
    });
    this.videoPublisherEncoderStateMachineArn = videoPublisherEncoderStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherEncoderStateMachineArn', {
      key: 'VideoPublisherEncoderStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherEncoderStateMachineArn',
      value: this.videoPublisherEncoderStateMachineArn!.toString(),
    });
    this.videoPublisherProcessLiveEventStateMachineArn = videoPublisherProcessLiveEventStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherProcessLiveEventStateMachineArn', {
      key: 'VideoPublisherProcessLiveEventStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherProcessLiveEventStateMachineArn',
      value: this.videoPublisherProcessLiveEventStateMachineArn!.toString(),
    });
    this.videoPublisherPublishDraftsStateMachineArn = videoPublisherPublishDraftsStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherPublishDraftsStateMachineArn', {
      key: 'VideoPublisherPublishDraftsStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherPublishDraftsStateMachineArn',
      value: this.videoPublisherPublishDraftsStateMachineArn!.toString(),
    });
    this.videoPublisherPublishTtsStateMachineArn = videoPublisherPublishTtsStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherPublishTtsStateMachineArn', {
      key: 'VideoPublisherPublishTtsStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherPublishTtsStateMachineArn',
      value: this.videoPublisherPublishTtsStateMachineArn!.toString(),
    });
    this.videoPublisherRepublishStateMachineArn = videoPublisherRepublishStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherRepublishStateMachineArn', {
      key: 'VideoPublisherRepublishStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherRepublishStateMachineArn',
      value: this.videoPublisherRepublishStateMachineArn!.toString(),
    });
    this.videoPublisherStateMachineArn = videoPublisherStateMachine.ref;
    new cdk.CfnOutput(this, 'CfnOutputVideoPublisherStateMachineArn', {
      key: 'VideoPublisherStateMachineArn',
      description: 'Current StateMachine Arn',
      exportName: 'sls-video-publisher-nonprod-VideoPublisherStateMachineArn',
      value: this.videoPublisherStateMachineArn!.toString(),
    });
    this.serviceEndpoint = [
      'https://',
      apiGatewayRestApi.ref,
      '.execute-api.',
      this.region,
      '.',
      this.urlSuffix,
      '/nonprod',
    ].join('');
    new cdk.CfnOutput(this, 'CfnOutputServiceEndpoint', {
      key: 'ServiceEndpoint',
      description: 'URL of the service endpoint',
      exportName: 'sls-video-publisher-nonprod-ServiceEndpoint',
      value: this.serviceEndpoint!.toString(),
    });
    this.exportedCapiOutputBucketArn = videoPublisherCapiOutputBucket.attrArn;
    new cdk.CfnOutput(this, 'CfnOutputExportedCapiOutputBucketArn', {
      key: 'ExportedCapiOutputBucketArn',
      exportName: 'video-publisher:nonprod:CapiOutputBucketArn',
      value: this.exportedCapiOutputBucketArn!.toString(),
    });
    this.exportedVideoPublisherBucketArn = videoPublisherBucket.attrArn;
    new cdk.CfnOutput(this, 'CfnOutputExportedVideoPublisherBucketArn', {
      key: 'ExportedVideoPublisherBucketArn',
      exportName: 'video-publisher:nonprod:VideoPublisherBucketArn',
      value: this.exportedVideoPublisherBucketArn!.toString(),
    });
    this.domainName = 'video-publisher.dev.shdsvc.dowjones.io';
    new cdk.CfnOutput(this, 'CfnOutputDomainName', {
      key: 'DomainName',
      exportName: 'sls-video-publisher-nonprod-DomainName',
      value: this.domainName!.toString(),
    });
    this.distributionDomainName = 'd14efpgr2xav6t.cloudfront.net';
    new cdk.CfnOutput(this, 'CfnOutputDistributionDomainName', {
      key: 'DistributionDomainName',
      exportName: 'sls-video-publisher-nonprod-DistributionDomainName',
      value: this.distributionDomainName!.toString(),
    });
    this.hostedZoneId = 'Z2FDTNDATAQYW2';
    new cdk.CfnOutput(this, 'CfnOutputHostedZoneId', {
      key: 'HostedZoneId',
      exportName: 'sls-video-publisher-nonprod-HostedZoneId',
      value: this.hostedZoneId!.toString(),
    });
  }
}
