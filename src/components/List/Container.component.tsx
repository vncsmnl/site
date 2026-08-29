import type { ReactElement } from 'react';
import type { WithChildren } from '~/types';

interface ContainerProps extends WithChildren {}

export function Container({ children }: ContainerProps): ReactElement {
	return (
		<ul className="flex flex-col space-y-4" role="list">
			{children}
		</ul>
	);
}
