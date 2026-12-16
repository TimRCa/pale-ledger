// Lets plain Node scripts import the TypeScript dataset: extensionless relative imports resolve to .ts.
export async function resolve(spec, ctx, next) {
	try {
		return await next(spec, ctx);
	} catch (e) {
		if (/^\.{1,2}\//.test(spec) && !/\.[a-z]+$/i.test(spec)) return next(spec + '.ts', ctx);
		throw e;
	}
}
