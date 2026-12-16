import { Fragment } from 'react';
import { splitByQuery } from '../utils/highlight';

type Props = {
  text: string;
  query: string;
};

export function SearchHighlight({ text, query }: Props) {
  return (
    <>
      {splitByQuery(text, query).map((part, index) =>
        part.isMatch ? (
          <mark key={index}>{part.text}</mark>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}
