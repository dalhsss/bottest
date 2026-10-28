import { WASocket, WAMessage } from '@whiskeysockets/baileys';
import { processImageToSticker } from '../services/image';
import {
  ERROR_MESSAGE,
  UNSUPPORTED_MESSAGE,
  PROCESSING_MESSAGE,
} from '../constants/messages';
import {
  downloadMedia,
  isSupportedForSticker,
  cleanTempFiles,
} from '../services/media';
import { IMAGE_STICKER_CONFIG } from '../constants/config';

export const handleImage = async (
  sock: WASocket,
  sender: string,
  msg: WAMessage
): Promise<void> => {
  const imageMessage = msg.message?.imageMessage;

  try {
    if (!imageMessage || !isSupportedForSticker(msg)) {
      await sock.sendMessage(sender, {
        text: UNSUPPORTED_MESSAGE,
      });
      return;
    }

    const declaredSize = Number(imageMessage.fileLength ?? 0);

    if (
      declaredSize > 0 &&
      declaredSize > IMAGE_STICKER_CONFIG.maxFileSize
    ) {
      await sock.sendMessage(sender, {
        text: 'Imagem muito grande. O limite é 10 MB.',
      });
      return;
    }

    await sock.sendMessage(sender, {
      text: PROCESSING_MESSAGE,
    });

    const imageBuffer = await downloadMedia(msg);

    // Validate the actual downloaded size as well.
    if (imageBuffer.length > IMAGE_STICKER_CONFIG.maxFileSize) {
      await sock.sendMessage(sender, {
        text: 'Imagem muito grande. O limite é 10 MB.',
      });
      return;
    }

    const stickerBuffer = await processImageToSticker(imageBuffer);

    if (stickerBuffer.square) {
      await sock.sendMessage(sender, {
        sticker: stickerBuffer.square,
      });
    }

    if (stickerBuffer.original) {
      await sock.sendMessage(sender, {
        sticker: stickerBuffer.original,
      });
    }

    console.log('✅ Image sticker processing completed');
  } catch (error) {
    console.error('❌ Error processing image:', error);

    try {
      await sock.sendMessage(sender, {
        text: ERROR_MESSAGE,
      });
    } catch (sendError) {
      console.error('❌ Could not send image error message:', sendError);
    }
  } finally {
    cleanTempFiles();
  }
};
