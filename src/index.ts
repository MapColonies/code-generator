#!/usr/bin/env node
import { ArgumentParser } from 'argparse';
import { version } from '../package.json';
import { Projects, Tasks } from './models/enums';
import Generator from './generator';
import './loader';

const parser: ArgumentParser = new ArgumentParser();

parser.add_argument('-v', '--version', { action: 'version', version });
parser.add_argument('-tf', '--targetFile');
parser.add_argument('-p', '--project');
parser.add_argument('-gt', '--generateTask');
parser.add_argument('-ormd', '--ORMDecorators');
parser.add_argument('-uns', '--useNamingStrategy');

const args = parser.parse_args() as Record<string, string>;
const targetFilePath: string = args['targetFile'];
const projectName: Projects = args['project'] as Projects;
const generateTask: Tasks = args['generateTask'] as Tasks;
const ORMDecorators: string = args['ORMDecorators'];
const useNamingStrategyArgs: string = args['useNamingStrategy'];
const decorators: string[] = ORMDecorators ? ORMDecorators.split(',').map((decorator) => decorator.trim()) : [];
const useNamingStrategy: string[] = useNamingStrategyArgs ? useNamingStrategyArgs.split(',').map((arg) => arg.trim()) : [];

const isValidEnumValue = <T extends Record<string, string>>(enumType: T, value: string | undefined): value is T[keyof T] => {
  return value !== undefined && Object.values(enumType).includes(value);
};

const validateCliArgs = (): void => {
  const missingArgs: string[] = [];

  if (targetFilePath === undefined || targetFilePath.trim() === '') {
    missingArgs.push('--targetFile');
  }

  if (!isValidEnumValue(Projects, projectName)) {
    missingArgs.push(`--project (one of: ${Object.values(Projects).join(', ')})`);
  }

  if (!isValidEnumValue(Tasks, generateTask)) {
    missingArgs.push(`--generateTask (one of: ${Object.values(Tasks).join(', ')})`);
  }

  if (missingArgs.length > 0) {
    throw new Error(`Missing or invalid CLI arguments: ${missingArgs.join('; ')}`);
  }
};

const main = async (): Promise<void> => {
  try {
    validateCliArgs();
    await Generator.runOrDie(projectName, generateTask, targetFilePath, decorators, useNamingStrategy);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

void main();
