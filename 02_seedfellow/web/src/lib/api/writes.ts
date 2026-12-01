import "server-only";
import { apiAsMember, forgetToken } from "@/lib/api/session";

// What came of a write. A number is the status the API answered with, and `body` is what it
// sent when that was JSON, with the two keys a refusal carries named. The two words are the
// cases with no answer at all: there was no token to send, or the API could not be reached.
export type ApiAnswer =
	| {
			status: number;
			body: {
				message?: string;
				errors?: Record<string, string[]>;
			} | null;
	  }
	| { status: "signed out" | "unreachable"; body: null };

// What a write sends. A FormData payload is sent as a multipart body, the only way a file
// can travel; anything else is sent as JSON. A multipart body names its own Content-Type,
// with the boundary between its parts in it. Only fetch knows that boundary, so for
// FormData the header is left to fetch.
function bodyOf(payload: unknown): {
	headers: Record<string, string>;
	body: string | FormData | undefined;
} {
	if (payload === undefined || payload instanceof FormData) {
		return { headers: {}, body: payload };
	}

	return {
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	};
}

// A refusal is an answer, not an exception, so it is read like any other. Only JSON is
// read as JSON: a 204 has no body, and a proxy's error page is HTML.
async function answerOf(response: Response): Promise<ApiAnswer> {
	const isJson =
		response.status !== 204 &&
		(response.headers.get("Content-Type")?.includes("application/json") ??
			false);

	return {
		status: response.status,
		body: isJson ? await response.json() : null,
	};
}

// A write to the API as the member whose browser called the action.
export async function apiWrite(
	path: string,
	method: "POST" | "PATCH" | "DELETE",
	payload?: unknown,
): Promise<ApiAnswer> {
	let response: Response | null;
	try {
		response = await apiAsMember(path, { method, ...bodyOf(payload) });
	} catch {
		// No answer came back at all: the API is down, or the network to it is.
		return { status: "unreachable", body: null };
	}

	if (response === null) {
		return { status: "signed out", body: null };
	}

	// A token the API no longer honours is worth nothing, so it stops being kept: the next
	// page is rendered signed out instead of sending it again and again.
	if (response.status === 401) {
		await forgetToken();
	}

	return answerOf(response);
}

// A write from somebody who has no token yet, which is what joining and signing in are.
export async function apiWriteAsVisitor(
	path: string,
	payload: unknown,
): Promise<ApiAnswer> {
	const { headers, body } = bodyOf(payload);

	try {
		const response = await fetch(`${process.env.API_URL}${path}`, {
			method: "POST",
			cache: "no-store",
			headers: { Accept: "application/json", ...headers },
			body,
		});
		return answerOf(response);
	} catch {
		return { status: "unreachable", body: null };
	}
}
