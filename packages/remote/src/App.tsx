import { TokenCredential } from '@azure/identity';
import { useEffect } from 'react';

export default ({ tokenCredential }: { tokenCredential: TokenCredential }) => {
	useEffect(() => {
		console.log('Remote useEffect');
		console.log(tokenCredential);
	}, []);

	return (
		<div>
			<h1>Remote Module</h1>
		</div>
	);
};
