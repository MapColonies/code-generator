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

  it('always generates an empty resolver class per ObjectType', async () => {
    await generateGraphQL(targetFilePath);

    expect(outputFileContent).toContain('export class MockOptionsResolver');
    expect(outputFileContent).toMatch(/import \{[^}]*\bResolver\b[^}]*\} from "type-graphql"/);
  });

  it('imports and registers an enum field', async () => {
    await generateGraphQL(targetFilePath);

    expect(outputFileContent).toContain('import { mockEnum } from "mockPackage"');
    expect(outputFileContent).toContain('registerEnumType(mockEnum, {name: "mockEnum"})');
  });
});
