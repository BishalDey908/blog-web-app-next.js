import test from 'node:test';
import assert from 'node:assert/strict';
import { postUpsertSchema } from '../src/lib/validations/admin.js';
import { commentCreateSchema, contactMessageSchema } from '../src/lib/validations/public.js';

test('postUpsertSchema rejects invalid slug characters', () => {
  const parsed = postUpsertSchema.safeParse({
    title: 'Valid Security Title',
    slug: 'Invalid Slug With Spaces!',
    contentHtml: '<p>Content</p>',
    categoryId: 'cat_12345',
    authorId: 'auth_12345',
  });
  assert.equal(parsed.success, false);
});

test('commentCreateSchema enforces minimum length', () => {
  const shortComment = commentCreateSchema.safeParse({
    postId: 'post_12345',
    authorName: 'A',
    content: 'hi',
  });
  assert.equal(shortComment.success, false);
});

test('contactMessageSchema accepts valid contact payload', () => {
  const ok = contactMessageSchema.safeParse({
    name: 'Security Researcher',
    email: 'researcher@example.com',
    subject: 'Responsible Disclosure Inquiry',
    message: 'Sharing details regarding a configuration issue.',
  });
  assert.equal(ok.success, true);
});
