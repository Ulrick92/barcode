import { QRCodeSVG } from "qrcode.react";
import logoBiohazard from "../assets/biohazard.png";
import type { LabelData } from "../types/label";
import { compactDin } from "../utils/format";
import { fullName, qrPayload, recipientHeading } from "../utils/labelText";
import { DinText } from "./DinText";
import { IsbtBarcode } from "./IsbtBarcode";
import * as S from "./styles/labelPartial.styles";

interface LabelPartialProps {
  label: LabelData;
}

const PartialInfo = ({ label, withProductLine }: { label: LabelData; withProductLine: boolean }) => {
  const hasBiohazard = label.donation.biohazardLevel > 0;
  return (
    <S.GridContainer $grid={hasBiohazard}>
      <S.Info>
        {label.product.name}
        <br />
        {withProductLine && (
          <>
            Product: {label.product.code}
            <br />
          </>
        )}
        {recipientHeading(label)}
        {hasBiohazard ? <br /> : " "}
        {fullName(label.expiry.recipient)}
        <br />
        Recipient ID: {label.expiry.recipient.id}
      </S.Info>
      {hasBiohazard && (
        <S.Biohazard>
          <S.Logo>
            <img src={logoBiohazard} alt="Biohazard" />
          </S.Logo>
          BIOHAZARD
        </S.Biohazard>
      )}
    </S.GridContainer>
  );
};

/** Étiquettes partielles 3 × 4 : une variante avec code-barres DIN, une avec QR code. */
export const LabelPartial = ({ label }: LabelPartialProps) => (
  <>
    <S.PartialLabelContainer data-testid="label-partial-barcode">
      <S.LabelInner>
        <S.CenterText>
          <IsbtBarcode value={compactDin(label.collection.din)} width={0.82} height={16} />
          <DinText din={label.collection.din} styles={S} />
        </S.CenterText>
        <S.Vertical>Partial Label</S.Vertical>
        <PartialInfo label={label} withProductLine />
      </S.LabelInner>
    </S.PartialLabelContainer>

    <S.PartialLabelContainer data-testid="label-partial-qr">
      <S.LabelInner>
        <S.FloatContent>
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
        <S.Vertical>Partial Label</S.Vertical>
        <PartialInfo label={label} withProductLine={false} />
      </S.LabelInner>
    </S.PartialLabelContainer>
  </>
);
