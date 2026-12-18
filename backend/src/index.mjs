import {
  DynamoDBClient, QueryCommand, GetItemCommand, PutItemCommand, DeleteItemCommand,
} from '@aws-sdk/client-dynamodb';
import { createHandler } from './handler.mjs';

const client = new DynamoDBClient({});
const TableName = process.env.TABLE_NAME;
const key = (owner, id) => ({ owner: { S: owner }, id: { S: id } });
const decode = (item) => ({ id: item.id.S, title: item.title.S, done: item.done.BOOL });

async function conditional(command) {
  try {
    await client.send(command);
    return true;
  } catch (error) {
    if (error.name === 'ConditionalCheckFailedException') return false;
    throw error;
  }
}

const store = {
  async list(owner) {
    // shortcut: personal lists fit one API response; add public pagination before high-volume use.
    const habits = [];
    let ExclusiveStartKey;
    do {
      const page = await client.send(new QueryCommand({
        TableName, KeyConditionExpression: '#owner = :owner',
        ExpressionAttributeNames: { '#owner': 'owner' },
        ExpressionAttributeValues: { ':owner': { S: owner } },
        ExclusiveStartKey, ConsistentRead: true,
      }));
      for (const item of page.Items ?? []) habits.push(decode(item));
      ExclusiveStartKey = page.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    return habits;
  },
  async get(owner, id) {
    const { Item } = await client.send(new GetItemCommand({ TableName, Key: key(owner, id), ConsistentRead: true }));
    return Item ? decode(Item) : undefined;
  },
  async create(owner, habit) {
    await client.send(new PutItemCommand({
      TableName,
      Item: { ...key(owner, habit.id), title: { S: habit.title }, done: { BOOL: habit.done } },
      ConditionExpression: 'attribute_not_exists(id)',
    }));
  },
  async replace(owner, habit) {
    return conditional(new PutItemCommand({
      TableName,
      Item: { ...key(owner, habit.id), title: { S: habit.title }, done: { BOOL: habit.done } },
      ConditionExpression: 'attribute_exists(id)',
    }));
  },
  async remove(owner, id) {
    return conditional(new DeleteItemCommand({
      TableName, Key: key(owner, id), ConditionExpression: 'attribute_exists(id)',
    }));
  },
};

export const handler = createHandler(store);
