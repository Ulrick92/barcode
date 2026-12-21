import { QRCodeSVG } from "qrcode.react";
import logoBiohazard from "../assets/biohazard.png";
import type { LabelData } from "../types/label";
import { compactDin, displayedCharacteristics, removeTime } from "../utils/format";
import { fullName, qrPayload, recipientHeading, storageMessage, usageMessage, volumeLines } from "../utils/labelText";
import { DinText } from "./DinText";
import { IsbtBarcode } from "./IsbtBarcode";
import * as S from "./styles/labelCryo.styles";

interface LabelCryoProps {
  label: LabelData;
}

const ProductTitle = ({ label }: LabelCryoProps) => (
  <S.Title>
    {label.product.name}
    {label.product.forTransplant && <S.Span>, for transplant</S.Span>}
  </S.Title>
);

const Dates = ({ label }: LabelCryoProps) => (
  <S.BlockText>
    <div>
      <S.Span>Collection Date:</S.Span>
      <S.DateLabel>{removeTime(label.collection.date.local)}</S.DateLabel>
    </div>
    <div>
      <S.Span>Expiry Date:</S.Span>
      <S.DateLabel>{removeTime(label.expiry.date.local)}</S.DateLabel>
    </div>
  </S.BlockText>
);

/** Colonne de droite commune aux deux étiquettes cryo : risque biologique, receveur, établissement. */
const RecipientBlock = ({ label }: LabelCryoProps) => {
  const hasBiohazard = label.donation.biohazardLevel > 0;
  return (
    <S.Block>
      <S.FloatContent $flex={hasBiohazard}>
        {hasBiohazard && (
          <S.Logo>
            <img src={logoBiohazard} alt="Biohazard" />
          </S.Logo>
        )}
        <S.Biohazard $widthBox={hasBiohazard}>
          {hasBiohazard && (
            <>
              BIOHAZARD
              <br />
            </>
          )}
          <S.Span>{usageMessage(label).toUpperCase()}</S.Span>
        </S.Biohazard>
      </S.FloatContent>
      <S.Info>
        <div>
          {recipientHeading(label)}
          <br />
          {fullName(label.expiry.recipient)}
          <br />
          Recipient ID: {label.expiry.recipient.id}
          <br />
          Date of Birth: {label.expiry.recipient.dateOfBirth}
        </div>
      </S.Info>
      <S.Bottom>
        Processing Facility <br />
        {label.expiry.processingFacility}
      </S.Bottom>
    </S.Block>
  );
};

/** Étiquettes pour poches cryoconservées (deux parties). */
export const LabelCryo = ({ label }: LabelCryoProps) => {
  const [volumeLine1, volumeLine2] = volumeLines(label);
  return (
    <>
      <S.FinalLabelContainer data-testid="label-cryo-main">
        <S.LabelInner>
          <S.Block>
            <IsbtBarcode value={compactDin(label.collection.din)} width={1} height={24} />
            <DinText din={label.collection.din} styles={S} />
            <IsbtBarcode value={label.product.code} width={1.38} height={26} fontSize={9} />
            <ProductTitle label={label} />
            <Dates label={label} />
            <S.Libele>Partial Label</S.Libele>
          </S.Block>
          <RecipientBlock label={label} />
        </S.LabelInner>
      </S.FinalLabelContainer>

      <S.FinalLabelContainer data-testid="label-cryo-detail">
        <S.LabelInner>
          <S.Block>
            <S.FloatContent $flex>
              <S.QRCodeBlock>
                <QRCodeSVG value={qrPayload(label)} size={31} />
              </S.QRCodeBlock>
              <S.CodeContainer>
                <div>
                  <DinText din={label.collection.din} styles={S} />
                  <S.Info>Product: {label.product.code}</S.Info>
                </div>
              </S.CodeContainer>
            </S.FloatContent>
            <ProductTitle label={label} />
            <S.LongText>
              {displayedCharacteristics(label.product.characteristics).map((item) => (
                <span key={item}>
                  {item}
                  <br />
                </span>
              ))}
              {volumeLine1}
              <br />
              {volumeLine2}
              <br />
              {storageMessage(label)}
              <br />
              Collection Center or Registry <br />
              {label.expiry.processingFacility}
            </S.LongText>
            <Dates label={label} />
            <S.Libele>Partial Label</S.Libele>
          </S.Block>
          <RecipientBlock label={label} />
        </S.LabelInner>
      </S.FinalLabelContainer>
    </>
  );
};
