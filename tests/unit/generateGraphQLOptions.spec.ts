import { SourceFile } from 'ts-morph';
import { PropertiesTypes } from '@map-colonies/mc-model-types';
// `jest.mock` below is hoisted above this import by ts-jest, so `generateGraphQL` picks up the
// mocked `getGraphQLClassMapping()` defined here.
import { generateGraphQL } from '../../src/graphql/generateGraphQL';

jest.mock('@map-colonies/mc-model-types', () => ({
  ...jest.requireActual('@map-colonies/mc-model-types'),
  getGraphQLClassMapping: () => [
    {
      name: 'MockOptions',
      fields: [
        {
          prop: 'count',
          nullable: false,
          mappingType: {
            value: 'number',
            type: PropertiesTypes.PRIMITIVE,
            graphqlScalar: 'Int',
          },
        },
        {
          prop: 'mockEnum',
          nullable: true,
          mappingType: {
            value: 'mockEnum',
            type: PropertiesTypes.ENUM,
            importFromPackage: 'mockPackage',
          },
        },
      ],
    },
  ],
}));

describe('generateGraphQL options', () => {
  const targetFilePath = 'tests/data/ORM/options-output.ts';
  let outputFileContent = '';

  beforeEach(() => {
    outputFileContent = '';
    jest.spyOn(SourceFile.prototype, 'save').mockImplementation(async function (this: SourceFile) {
      outputFileContent = this.getFullText();
      return Promise.resolve();
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
  });

  it('emits an explicit Int scalar for a field with graphqlScalar set', async () => {
    await generateGraphQL(targetFilePath);

    expect(outputFileContent).toContain('(type) => Int, { nullable: false }');
    expect(outputFileContent).toMatch(/import \{[^}]*\bInt\b[^}]*\} from "type-graphql"/);
  });

  it('skips resolver generation and the Resolver import when skipResolvers is set', async () => {
    await generateGraphQL(targetFilePath, { skipResolvers: true });

    expect(outputFileContent).not.toContain('Resolver');
  });

  it('still generates resolvers by default (skipResolvers unset)', async () => {
    await generateGraphQL(targetFilePath);

    expect(outputFileContent).toContain('export class MockOptionsResolver');
    expect(outputFileContent).toMatch(/import \{[^}]*\bResolver\b[^}]*\} from "type-graphql"/);
  });

  it('imports but does not register an enum listed in skipEnumRegistration', async () => {
    await generateGraphQL(targetFilePath, { skipEnumRegistration: ['mockEnum'] });

    expect(outputFileContent).toContain('import { mockEnum } from "mockPackage"');
    expect(outputFileContent).not.toContain('registerEnumType(mockEnum');
  });

  it('registers the enum by default (skipEnumRegistration unset)', async () => {
    await generateGraphQL(targetFilePath);

    expect(outputFileContent).toContain('registerEnumType(mockEnum, {name: "mockEnum"})');
  });
});
