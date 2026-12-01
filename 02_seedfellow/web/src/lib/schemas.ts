import { z } from "zod";

// What joining needs. The limits are the API's own, so a form this schema passes is a form
// the API will not refuse for its shape. The API still decides: an address that is taken is
// something only it knows.
export const joinSchema = z
	.object({
		name: z
			.string()
			.trim()
			.min(1, "Write your name.")
			.max(255, "Keep it to 255 characters."),
		email: z
			.email("Write an email address, like name@example.org.")
			.max(255, "Keep it to 255 characters."),
		password: z.string().min(12, "At least 12 characters."),
		password_confirmation: z.string(),
	})
	.refine(
		(joinValues) => joinValues.password === joinValues.password_confirmation,
		{
			path: ["password_confirmation"],
			message: "The two passwords differ.",
		},
	);

// What signing in needs. The API checks the pair, so the form only asks that both are there.
export const loginSchema = z.object({
	email: z.email("Write an email address, like name@example.org."),
	password: z.string().min(1, "Write your password."),
});

export type JoinValues = z.infer<typeof joinSchema>;

// Whether a field name the API sent back is one of the join form's own. Only the schema's
// own keys count: `'constructor' in shape` is true of every object.
export function isJoinField(name: string): name is keyof JoinValues {
	return Object.hasOwn(joinSchema.shape, name);
}
export type LoginValues = z.infer<typeof loginSchema>;

// What a borrow needs: which variety. Never which member: that comes from the session.
export const borrowSchema = z.object({
	variety_id: z.number().int().positive(),
});

// Which packet is coming back. The API decides whether it is this member's to return.
export const returnSchema = z.object({
	borrowing_id: z.number().int().positive(),
});

// What a harvest note says. The keys are the API's own field names, and every limit is the
// API's own, so a note this schema passes is a note the API accepts.
const harvestNoteFields = z.object({
	body: z
		.string()
		.trim()
		.min(1, "Say what came up.")
		.max(2000, "Keep it to 2000 characters."),
	seeds_sown: z
		.number({ error: "Write how many seeds you sowed." })
		.int("Whole seeds only.")
		.min(1, "At least one seed went in.")
		.max(10000, "At most 10000 seeds."),
	seeds_germinated: z
		.number({ error: "Write how many came up." })
		.int("Whole seeds only.")
		.min(0, "Zero or more came up."),
});

const GERMINATED_EXCEEDS_SOWN_ERROR = {
	path: ["seeds_germinated"],
	message: "More seeds cannot have germinated than were sown.",
};

// A whole note, as it is first written.
export const harvestNoteSchema = harvestNoteFields.refine(
	(note) => note.seeds_germinated <= note.seeds_sown,
	GERMINATED_EXCEEDS_SOWN_ERROR,
);

// A correction: any of the same fields, each held to the same rules. The two numbers can
// only be compared here when both were sent. When one was left out, its stored value is on
// the API, and the API compares against that.
export const harvestNoteUpdateSchema = harvestNoteFields
	.partial()
	.refine(
		(note) =>
			note.seeds_germinated === undefined ||
			note.seeds_sown === undefined ||
			note.seeds_germinated <= note.seeds_sown,
		GERMINATED_EXCEEDS_SOWN_ERROR,
	);

// A photograph of the harvest. The API takes a JPEG or a PNG of at most 1024 KB, and a
// kilobyte there is 1024 bytes.
export const harvestPhotoSchema = z.object({
	photo: z
		.file("Choose a photo.")
		.mime(["image/jpeg", "image/png"], "Choose a JPEG or a PNG.")
		.max(1024 * 1024, "Choose a photo of 1 MB or less."),
});

export type HarvestNoteValues = z.infer<typeof harvestNoteSchema>;
export type HarvestPhotoValues = z.infer<typeof harvestPhotoSchema>;

// Whether a field name the API sent back is one of the harvest note's own. Only the
// schema's own keys count: `'constructor' in shape` is true of every object.
export function isHarvestNoteField(
	name: string,
): name is keyof HarvestNoteValues {
	return Object.hasOwn(harvestNoteSchema.shape, name);
}
